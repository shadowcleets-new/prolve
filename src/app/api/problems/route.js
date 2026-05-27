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
    if (isRateLimited(ip, 5, 5 * 60_000)) { // 5 submissions per 5 minutes per IP
      return NextResponse.json({ error: 'Too many submissions. Please wait a few minutes.' }, { status: 429 });
    }
    const body = await request.json();
    const { original_text, translated_text, detected_language, category, issue_type, suggested_title, severity, sentiment, confidence, user_edited, city, state, major_outfit_source } = body;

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

    // Auto-detect city/state from Vercel geolocation headers if not manually filled
    let detectedCity = city ? String(city).trim() : '';
    if (!detectedCity) {
      const vercelCity = request.headers.get('x-vercel-ip-city');
      if (vercelCity) {
        try {
          detectedCity = decodeURIComponent(vercelCity).trim();
        } catch {
          detectedCity = vercelCity.trim();
        }
      }
    }

    let detectedState = state ? String(state).trim() : '';
    if (!detectedState) {
      const vercelRegion = request.headers.get('x-vercel-ip-country-region');
      if (vercelRegion) {
        try {
          detectedState = decodeURIComponent(vercelRegion).trim();
        } catch {
          detectedState = vercelRegion.trim();
        }
      }
    }

    if (detectedState && STATE_NAMES[detectedState.toUpperCase()]) {
      detectedState = STATE_NAMES[detectedState.toUpperCase()];
    }

    const { data, error } = await db.createProblem({
      original_text, translated_text, detected_language, category, issue_type,
      suggested_title, severity, sentiment, confidence: parseFloat(confidence) || 0,
      user_edited: !!user_edited, city: detectedCity, state: detectedState, major_outfit_source
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ problem: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
