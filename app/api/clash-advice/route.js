import { NextResponse } from 'next/server';
import { getLiveDataset } from '../../../lib/sheets.js';
import { getClashAdvice } from '../../../lib/query.js';
import { SECTIONS, getTodayIST, apiCacheHeaders } from '../../../lib/config.js';

export const revalidate = 300;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const section = (searchParams.get('section') || 'A').toUpperCase();
  const date = searchParams.get('date');
  const sessionId = searchParams.get('sessionId') || null;

  if (!SECTIONS.includes(section)) {
    return NextResponse.json({ ok: false, error: { message: `Invalid section: ${section}` } }, { status: 400 });
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ ok: false, error: { message: 'Valid YYYY-MM-DD date parameter is required.' } }, { status: 400 });
  }

  try {
    const today = getTodayIST();
    const dataset = await getLiveDataset();
    const advice = getClashAdvice(dataset, section, date, today, sessionId);

    return NextResponse.json(
      {
        ok: true,
        data: advice,
      },
      { headers: apiCacheHeaders(false) }
    );
  } catch (err) {
    return NextResponse.json({ ok: false, error: { message: err.message } }, { status: 500 });
  }
}
