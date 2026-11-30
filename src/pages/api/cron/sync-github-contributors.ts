import type { NextApiRequest, NextApiResponse } from 'next';
import { syncGitHubContributors } from '@/server/schedules/syncContributors';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized at Cron' });
  }

  try {
    const result = await syncGitHubContributors();

    res.status(200).json({
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to sync contributors',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}