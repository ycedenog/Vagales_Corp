export const RIOT_ACCOUNTS_MAP: Record<string, { gameName: string; tagLine: string; region: string } | null> = {
  andrew: { gameName: 'Rip peep', tagLine: '111', region: 'la1' },
  sergio: { gameName: 'Snorlaxx', tagLine: '7173', region: 'la1' }, // Dani
  david: { gameName: 'Alias Jr', tagLine: 'Ñeta', region: 'la1' },
  eduardo: { gameName: 'el shaco guzman', tagLine: 'CDS', region: 'la1' },
  fudokisho: { gameName: 'Ing ChonGuero', tagLine: 'ECU', region: 'la1' },
  jeremy: { gameName: 'DevourmentG', tagLine: 'BSC', region: 'la1' }, // Geremy
  gianni: { gameName: 'El Niño PolIa', tagLine: 'FCB', region: 'la1' },
  jim: { gameName: 'EL CHIVO 666', tagLine: 'ECU', region: 'la1' },
  jordan: { gameName: 'ShΔüna', tagLine: 'Jor', region: 'la1' },
  nayib: { gameName: 'Nayib', tagLine: '001', region: 'la1' },
  jose: { gameName: 'RusoZ26', tagLine: 'LAN', region: 'la1' }, // Ruso
  subiaga: { gameName: 'ketsup', tagLine: 'ppga', region: 'la1' },
  tommy: { gameName: 'IngMendoza', tagLine: '1514', region: 'la1' },
  william: { gameName: 'WILL EzMID', tagLine: '420', region: 'la1' },
  yonkani: { gameName: 'Isabel', tagLine: 'uwu', region: 'la1' },
  shaika: { gameName: 'Shaika', tagLine: 'Sicko', region: 'la1' },
  miguel: null,
};

const TIER_BASE_ELO: Record<string, number> = {
  IRON: 400,
  BRONZE: 800,
  SILVER: 1200,
  GOLD: 1600,
  PLATINUM: 2000,
  EMERALD: 2400,
  DIAMOND: 2800,
  MASTER: 3200,
  GRANDMASTER: 3500,
  CHALLENGER: 3800,
};

const DIVISION_BONUS: Record<string, number> = {
  IV: 0,
  III: 100,
  II: 200,
  I: 300,
};

export function getLolEloFromTier(tier?: string, rank?: string): number {
  if (!tier) return 1200; // Unranked fallback (Silver IV equivalent)
  const base = TIER_BASE_ELO[tier.toUpperCase()] ?? 1200;
  const div = rank ? (DIVISION_BONUS[rank.toUpperCase()] ?? 0) : 0;
  return base + div;
}
