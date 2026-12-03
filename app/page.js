import ClientHome from './ClientHome';
import { getLiveDataset, toPublicDataset } from '../lib/sheets.js';
import { getTodayIST } from '../lib/config.js';

export const revalidate = 300;

export default async function HomePage() {
  let initialData = null;
  try {
    const dataset = await getLiveDataset();
    initialData = {
      ...toPublicDataset(dataset),
      today: getTodayIST(),
    };
  } catch (_) {
    // Client falls back to /api/bootstrap if build/SSR fetch fails
  }
  return <ClientHome initialData={initialData} />;
}
