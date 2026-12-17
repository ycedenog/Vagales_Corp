export type StarRole = 'general' | 'top' | 'mid' | 'jg' | 'adc' | 'supp';

export interface PlayerStarRating {
  general: number;
  top: number;
  mid: number;
  jg: number;
  adc: number;
  supp: number;
}

const DEFAULT_STAR_RATING: PlayerStarRating = {
  general: 3,
  top: 3,
  mid: 3,
  jg: 3,
  adc: 3,
  supp: 3,
};

export const PLAYER_STAR_RATINGS: Record<string, PlayerStarRating> = {
  shaika: { general: 5, top: 3, mid: 5, jg: 5.75, adc: 3.5, supp: 5 },
  andrew: { general: 3, top: 4, mid: 3.5, jg: 1, adc: 3.5, supp: 3.5 },
  david: { general: 5, top: 4.5, mid: 5, jg: 4.5, adc: 4.5, supp: 3 },
  eduardo: { general: 3, top: 2.5, mid: 3.5, jg: 2.5, adc: 2, supp: 3 },
  jim: { general: 3, top: 2.5, mid: 3.5, jg: 1, adc: 1, supp: 4 },
  jordan: { general: 4.75, top: 4, mid: 3.5, jg: 3, adc: 5, supp: 3 },
  jose: { general: 3, top: 3, mid: 3, jg: 3.5, adc: 1, supp: 4 },
  nayib: { general: 4, top: 3, mid: 4, jg: 2, adc: 4, supp: 3.5 },
  tommy: { general: 4.5, top: 4, mid: 5, jg: 5, adc: 3.5, supp: 3 },
  william: { general: 2, top: 1, mid: 2.5, jg: 0.5, adc: 1, supp: 3 },
  yonkani: { general: 4, top: 4, mid: 3.5, jg: 3.5, adc: 3, supp: 3.5 },
  jeremy: { general: 3, top: 4, mid: 1, jg: 1, adc: 2, supp: 0.5 },
  gianni: { general: 4, top: 3.5, mid: 3.5, jg: 4, adc: 2, supp: 3 },
  subiaga: { general: 3.5, top: 3.5, mid: 3, jg: 2, adc: 2.5, supp: 3.5 },
  fudokisho: { general: 3, top: 3, mid: 3.5, jg: 3, adc: 3.5, supp: 3 },
  jarley: { general: 3, top: 3, mid: 3, jg: 2, adc: 1.75, supp: 2 },
  sergio: { general: 1.5, top: 1, mid: 2, jg: 0.5, adc: 0.5, supp: 2 },
};

export function getPlayerStars(playerId: string, role: StarRole = 'general'): number {
  const rating = PLAYER_STAR_RATINGS[playerId] ?? DEFAULT_STAR_RATING;
  return rating[role];
}
