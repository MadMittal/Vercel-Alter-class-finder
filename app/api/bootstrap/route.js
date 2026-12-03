import { NextResponse } from 'next/server';
import { getLiveDataset, toPublicDataset } from '../../../lib/sheets.js';
import { SECTIONS, CFG, getTodayIST, apiCacheHeaders } from '../../../lib/config.js';

export const revalidate = 300; // Edge cache for 5 minutes

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const force = searchParams.get('refresh') === '1';
    const dataset = await getLiveDataset(force);
    const publicDs = toPublicDataset(dataset);
    const today = getTodayIST();

    return NextResponse.json(
      {
        ok: true,
        data: {
          sections: SECTIONS,
          courses: publicDs.courses,
          sessions: publicDs.sessions,
          today,
          minDate: publicDs.meta?.minDate || null,
          maxDate: publicDs.meta?.maxDate || null,
          defaultRangeDays: CFG.DEFAULT_RANGE_DAYS,
          termLabel: CFG.TERM_LABEL,
          counts: publicDs.meta?.counts || null,
          sourceFormat: publicDs.meta?.sourceFormat || null,
          generatedAt: publicDs.meta?.generatedAt || null,
        },
      },
      { headers: apiCacheHeaders(force) }
    );
  } catch (err) {
    return NextResponse.json({ ok: false, error: { message: err.message } }, { status: 500 });
  }
}
