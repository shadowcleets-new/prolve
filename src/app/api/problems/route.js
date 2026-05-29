import { db } from '@/lib/supabase';
import { NextResponse } from 'next/server';
import { isRateLimited, getClientIp } from '@/lib/rateLimit';
import { CATEGORIES, SEVERITY_LEVELS } from '@/lib/categories';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'votes';
  const limit = parseInt(searchParams.get('limit') || '50');

  const { data, error } = await db.getProblems({ category, sort, limit });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ problems: data }, {
    headers: {
      'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=59'
    }
  });
}

const STATE_NAMES = {
  'AN': 'Andaman and Nicobar Islands',
  'AP': 'Andhra Pradesh',
  'AR': 'Arunachal Pradesh',
  'AS': 'Assam',
  'BR': 'Bihar',
  'CH': 'Chandigarh',
  'CT': 'Chhattisgarh',
  'DN': 'Dadra and Nagar Haveli',
  'DD': 'Daman and Diu',
  'DL': 'Delhi',
  'GA': 'Goa',
  'GJ': 'Gujarat',
  'HR': 'Haryana',
  'HP': 'Himachal Pradesh',
  'JK': 'Jammu and Kashmir',
  'JH': 'Jharkhand',
  'KA': 'Karnataka',
  'KL': 'Kerala',
  'LA': 'Ladakh',
  'LD': 'Lakshadweep',
  'MP': 'Madhya Pradesh',
  'MH': 'Maharashtra',
  'MN': 'Manipur',
  'ML': 'Meghalaya',
  'MZ': 'Mizoram',
  'NL': 'Nagaland',
  'OR': 'Odisha',
  'PY': 'Puducherry',
  'PB': 'Punjab',
  'RJ': 'Rajasthan',
  'SK': 'Sikkim',
  'TN': 'Tamil Nadu',
  'TG': 'Telangana',
  'TR': 'Tripura',
  'UP': 'Uttar Pradesh',
  'UT': 'Uttarakhand',
  'WB': 'West Bengal'
};

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    // 15 submissions per 5 minutes to accommodate complex multi-split submissions
    if (await isRateLimited(ip, 15, 5 * 60_000)) {
      return NextResponse.json({ error: 'Too many submissions. Please wait a few minutes.' }, { status: 429 });
    }
    const body = await request.json();
    const isArray = Array.isArray(body);
    const problemsToCreate = isArray ? body : [body];

    if (problemsToCreate.length === 0) {
      return NextResponse.json({ error: 'No data provided' }, { status: 400 });
    }

    // Auto-detect city/state from Vercel geolocation headers once if not manually filled
    const vercelCityHeader = request.headers.get('x-vercel-ip-city');
    let vercelCity = '';
    if (vercelCityHeader) {
      try {
        vercelCity = decodeURIComponent(vercelCityHeader).trim();
      } catch {
        vercelCity = vercelCityHeader.trim();
      }
    }

    const vercelRegionHeader = request.headers.get('x-vercel-ip-country-region');
    let vercelState = '';
    if (vercelRegionHeader) {
      try {
        vercelState = decodeURIComponent(vercelRegionHeader).trim();
      } catch {
        vercelState = vercelRegionHeader.trim();
      }
    }
    if (vercelState && STATE_NAMES[vercelState.toUpperCase()]) {
      vercelState = STATE_NAMES[vercelState.toUpperCase()];
    }

    const createdProblems = [];

    for (const prob of problemsToCreate) {
      const { original_text, translated_text, detected_language, category, issue_type, suggested_title, severity, sentiment, confidence, user_edited, city, state, major_outfit_source } = prob;

      if (!original_text || !category) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      // Strict schema boundary validation
      const categoryConfig = CATEGORIES[category];
      if (!categoryConfig) {
        return NextResponse.json({ error: 'Invalid product category' }, { status: 400 });
      }

      if (issue_type && !categoryConfig.issues[issue_type]) {
        return NextResponse.json({ error: 'Invalid issue type for the selected category' }, { status: 400 });
      }

      if (severity && !SEVERITY_LEVELS[severity]) {
        return NextResponse.json({ error: 'Invalid severity level' }, { status: 400 });
      }

      const floatConfidence = parseFloat(confidence);
      if (confidence !== undefined && (isNaN(floatConfidence) || floatConfidence < 0 || floatConfidence > 1)) {
        return NextResponse.json({ error: 'Invalid confidence score boundary' }, { status: 400 });
      }

      const validSentiments = ['frustrated', 'angry', 'disappointed', 'annoyed', 'neutral', 'constructive'];
      if (sentiment && !validSentiments.includes(sentiment)) {
        return NextResponse.json({ error: 'Invalid sentiment classification' }, { status: 400 });
      }

      let detectedCity = city ? String(city).trim() : vercelCity;
      let detectedState = state ? String(state).trim() : vercelState;

      if (detectedState && STATE_NAMES[detectedState.toUpperCase()]) {
        detectedState = STATE_NAMES[detectedState.toUpperCase()];
      }

      const { data, error } = await db.createProblem({
        original_text, translated_text, detected_language, category, issue_type,
        suggested_title, severity, sentiment, confidence: parseFloat(confidence) || 0,
        user_edited: !!user_edited, city: detectedCity, state: detectedState, major_outfit_source
      });

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      createdProblems.push(data);
    }

    return NextResponse.json(
      isArray ? { problems: createdProblems } : { problem: createdProblems[0] }, 
      { status: 201 }
    );
  } catch (err) {
    console.error('API create problem error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
