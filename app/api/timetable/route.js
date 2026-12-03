import { NextResponse } from 'next/server';
import { getLiveDataset } from '../../../lib/sheets.js';
import { queryTimetable, queryUpcomingClashDays } from '../../../lib/query.js';
import { CFG, SECTIONS, getTodayIST, addDaysISO, apiCacheHeaders } from '../../../lib/config.js';

export const revalidate = 300;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const force = searchParams.get('refresh') === '1';
  const section = (searchParams.get('section') || 'A').toUpperCase();
  const today = getTodayIST();
  const range = searchParams.get('range');
  let from = searchParams.get('from');
  let to = searchParams.get('to');

  if (!SECTIONS.includes(section)) {
    return NextResponse.json({ ok: false, error: { message: `Invalid section: ${section}` } }, { status: 400 });
  }
  if (from && !ISO_DATE_RE.test(from)) {
    return NextResponse.json({ ok: false, error: { message: 'Valid YYYY-MM-DD from parameter is required.' } }, { status: 400 });
  }
  if (to && !ISO_DATE_RE.test(to)) {
    return NextResponse.json({ ok: false, error: { message: 'Valid YYYY-MM-DD to parameter is required.' } }, { status: 400 });
  }

  if (range === 'all') {
    from = from || '2000-01-01';
    to = to || '2099-12-31';
  } else {
    from = from || today;
    to = to || addDaysISO(from, CFG.DEFAULT_RANGE_DAYS);
  }

  try {
    const dataset = await getLiveDataset(force);
    const days = queryTimetable(dataset, section, from, to);
    const upcomingClashes = queryUpcomingClashDays(dataset, section, today);

    return NextResponse.json(
      {
        ok: true,
        data: { section, today, from, to, days, upcomingClashes },
      },
      { headers: apiCacheHeaders(force) }
    );
  } catch (err) {
    return NextResponse.json({ ok: false, error: { message: err.message } }, { status: 500 });
  }
}
