import { z } from 'zod';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './contract';

export const leaderboardSchema = z.object({
  rewards_active: z.boolean(),
  rows: z.array(
    z.object({
      place: z.number(),
      name: z.string(),
      learned: z.number(),
      is_me: z.boolean(),
    }),
  ),
});

export type Leaderboard = z.infer<typeof leaderboardSchema>;

export function fetchLeaderboard(): Promise<Leaderboard> {
  return apiRequest(API_ENDPOINTS.ME_LEADERBOARD, { schema: leaderboardSchema });
}
