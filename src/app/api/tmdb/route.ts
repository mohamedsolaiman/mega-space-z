import { NextRequest, NextResponse } from 'next/server';

const API_BASE = 'https://void.space-z.ai/api/tmdb';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const endpoint = searchParams.get('endpoint');

  if (!endpoint) {
    return NextResponse.json({ error: 'Missing endpoint parameter' }, { status: 400 });
  }

  try {
    // Forward all query params except endpoint to the external API
    const params = new URLSearchParams();
    params.set('endpoint', endpoint);

    // Copy any additional query params
    searchParams.forEach((value, key) => {
      if (key !== 'endpoint') {
        params.set(key, value);
      }
    });

    const response = await fetch(`${API_BASE}?${params.toString()}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('TMDB API proxy error:', error);
    return NextResponse.json({ error: 'Failed to fetch from TMDB API' }, { status: 500 });
  }
}
