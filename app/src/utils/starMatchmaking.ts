import type { Friend } from '../types';
import { getPlayerStars, type StarRole } from '../data/starRatings';

export const LOL_ROLES = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'] as const;
const LOL_ROLE_KEYS: StarRole[] = ['top', 'jg', 'mid', 'adc', 'supp'];

export interface StarMatchResult {
  teamA: Friend[];
  teamB: Friend[];
  rolesA?: string[];
  rolesB?: string[];
  totalStarsA: number;
  totalStarsB: number;
  maxLaneDiff: number;
  allWithinOneStar: boolean;
}

function getCombinations<T>(arr: T[], k: number): T[][] {
  const result: T[][] = [];
  const helper = (start: number, combo: T[]) => {
    if (combo.length === k) {
      result.push([...combo]);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      combo.push(arr[i]);
      helper(i + 1, combo);
      combo.pop();
    }
  };
  helper(0, []);
  return result;
}

function getPermutations<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr];
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const perm of getPermutations(rest)) {
      result.push([arr[i], ...perm]);
    }
  }
  return result;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function balanceTeamsByStars(
  players: Friend[],
  mode: 'lol' | 'cs2'
): StarMatchResult {
  const half = Math.floor(players.length / 2);

  // Generate candidate splits (cap at 252 for large pools to stay instant)
  let teamACombos: Friend[][];
  if (players.length <= 10) {
    teamACombos = getCombinations(players, half);
  } else {
    teamACombos = Array.from({ length: 252 }, () => shuffle(players).slice(0, half));
  }

  let bestViolations = Infinity;
  let bestMaxDiff = Infinity;
  let bestTotalDiff = Infinity;
  let bestResults: StarMatchResult[] = [];

  for (const rawTeamA of teamACombos) {
    const teamAIds = new Set(rawTeamA.map(p => p.id));
    const rawTeamB = players.filter(p => !teamAIds.has(p.id));

    if (mode === 'cs2') {
      // Sort both teams by general stars so paired matchups align
      const teamA = [...rawTeamA].sort(
        (a, b) => getPlayerStars(b.id, 'general') - getPlayerStars(a.id, 'general')
      );
      const teamB = [...rawTeamB].sort(
        (a, b) => getPlayerStars(b.id, 'general') - getPlayerStars(a.id, 'general')
      );

      const pairCount = Math.min(teamA.length, teamB.length);
      let violations = 0;
      let maxLaneDiff = 0;

      for (let i = 0; i < pairCount; i++) {
        const diff = Math.abs(
          getPlayerStars(teamA[i].id, 'general') - getPlayerStars(teamB[i].id, 'general')
        );
        if (diff > 1) violations++;
        if (diff > maxLaneDiff) maxLaneDiff = diff;
      }

      const totalStarsA = teamA.reduce((sum, p) => sum + getPlayerStars(p.id, 'general'), 0);
      const totalStarsB = teamB.reduce((sum, p) => sum + getPlayerStars(p.id, 'general'), 0);
      const totalDiff = Math.abs(totalStarsA - totalStarsB);

      if (
        violations < bestViolations ||
        (violations === bestViolations && totalDiff < bestTotalDiff) ||
        (violations === bestViolations && totalDiff === bestTotalDiff && maxLaneDiff < bestMaxDiff)
      ) {
        bestViolations = violations;
        bestTotalDiff = totalDiff;
        bestMaxDiff = maxLaneDiff;
        bestResults = [
          {
            teamA,
            teamB,
            totalStarsA,
            totalStarsB,
            maxLaneDiff,
            allWithinOneStar: violations === 0,
          },
        ];
      } else if (
        violations === bestViolations &&
        totalDiff === bestTotalDiff &&
        maxLaneDiff === bestMaxDiff
      ) {
        bestResults.push({
          teamA,
          teamB,
          totalStarsA,
          totalStarsB,
          maxLaneDiff,
          allWithinOneStar: violations === 0,
        });
      }
    } else {
      // LoL mode: match players by role (TOP, JUNGLE, MID, ADC, SUPPORT)
      const teamA = shuffle(rawTeamA);
      const pairCount = Math.min(teamA.length, rawTeamB.length);
      const permsB =
        rawTeamB.length <= 5 ? getPermutations(rawTeamB) : [shuffle(rawTeamB)];

      for (const teamB of permsB) {
        let violations = 0;
        let maxLaneDiff = 0;
        let totalStarsA = 0;
        let totalStarsB = 0;

        for (let i = 0; i < teamA.length; i++) {
          const roleKey = LOL_ROLE_KEYS[i % LOL_ROLE_KEYS.length];
          totalStarsA += getPlayerStars(teamA[i].id, roleKey);
        }
        for (let i = 0; i < teamB.length; i++) {
          const roleKey = LOL_ROLE_KEYS[i % LOL_ROLE_KEYS.length];
          totalStarsB += getPlayerStars(teamB[i].id, roleKey);
        }
        for (let i = 0; i < pairCount; i++) {
          const roleKey = LOL_ROLE_KEYS[i % LOL_ROLE_KEYS.length];
          const diff = Math.abs(
            getPlayerStars(teamA[i].id, roleKey) - getPlayerStars(teamB[i].id, roleKey)
          );
          if (diff > 1) violations++;
          if (diff > maxLaneDiff) maxLaneDiff = diff;
        }

        const totalDiff = Math.abs(totalStarsA - totalStarsB);

        if (
          violations < bestViolations ||
          (violations === bestViolations && totalDiff < bestTotalDiff) ||
          (violations === bestViolations && totalDiff === bestTotalDiff && maxLaneDiff < bestMaxDiff)
        ) {
          bestViolations = violations;
          bestTotalDiff = totalDiff;
          bestMaxDiff = maxLaneDiff;
          bestResults = [
            {
              teamA,
              teamB,
              rolesA: teamA.map((_, idx) => LOL_ROLES[idx % LOL_ROLES.length]),
              rolesB: teamB.map((_, idx) => LOL_ROLES[idx % LOL_ROLES.length]),
              totalStarsA,
              totalStarsB,
              maxLaneDiff,
              allWithinOneStar: violations === 0,
            },
          ];
        } else if (
          violations === bestViolations &&
          totalDiff === bestTotalDiff &&
          maxLaneDiff === bestMaxDiff
        ) {
          bestResults.push({
            teamA,
            teamB,
            rolesA: teamA.map((_, idx) => LOL_ROLES[idx % LOL_ROLES.length]),
            rolesB: teamB.map((_, idx) => LOL_ROLES[idx % LOL_ROLES.length]),
            totalStarsA,
            totalStarsB,
            maxLaneDiff,
            allWithinOneStar: violations === 0,
          });
        }
      }
    }
  }

  return bestResults[Math.floor(Math.random() * bestResults.length)];
}
