import { NextResponse } from 'next/server';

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

export async function GET(request) {
  let city = '';
  let state = '';

  const vercelCity = request.headers.get('x-vercel-ip-city');
  if (vercelCity) {
    try {
      city = decodeURIComponent(vercelCity).trim();
    } catch {
      city = vercelCity.trim();
    }
  }

  const vercelRegion = request.headers.get('x-vercel-ip-country-region');
  if (vercelRegion) {
    try {
      state = decodeURIComponent(vercelRegion).trim();
    } catch {
      state = vercelRegion.trim();
    }
  }

  if (state && STATE_NAMES[state.toUpperCase()]) {
    state = STATE_NAMES[state.toUpperCase()];
  }

  // Fallback for local development testing
  if (!city && !state) {
    city = 'Delhi';
    state = 'Delhi';
  }

  return NextResponse.json({ city, state });
}
