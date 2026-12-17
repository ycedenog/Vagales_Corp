import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shuffle, Users, Swords, Map, RotateCcw, Trophy, Check, Scale, Star } from 'lucide-react';
import { friends } from '../data/friends';
import { cs2Leaderboard } from '../data/leaderboard';
import { getPlayerStars, type StarRole } from '../data/starRatings';
import { balanceTeamsByStars } from '../utils/starMatchmaking';
import { RIOT_ACCOUNTS_MAP } from '../data/riotAccounts';
import { fetchLoLRank, type LiveLoLRank } from '../services/riotApi';

const CS2_MAPS = ['Dust II', 'Mirage', 'Inferno', 'Nuke', 'Overpass', 'Ancient', 'Vertigo', 'Anubis'];

const ROLE_TO_STAR_KEY: Record<string, StarRole> = {
  TOP: 'top',
  JUNGLE: 'jg',
  MID: 'mid',
  ADC: 'adc',
  SUPPORT: 'supp',
};

const formatStars = (value: number): string => Number(value.toFixed(2)).toString();

interface Team {
  players: typeof friends;
  roles?: string[];
  totalStars?: number;
  totalElo?: number;
}

export default function Randomizer() {
  const [gameMode, setGameMode] = useState<'lol' | 'cs2'>('lol');
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [teamA, setTeamA] = useState<Team | null>(null);
  const [teamB, setTeamB] = useState<Team | null>(null);
  const [selectedMap, setSelectedMap] = useState<string>('');
  const [matchMeta, setMatchMeta] = useState<{ maxLaneDiff: number; allWithinOneStar: boolean } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lolRankMap, setLolRankMap] = useState<Record<string, LiveLoLRank | null>>({});

  useEffect(() => {
    let active = true;
    const loadLolRanks = async () => {
      for (const [id, config] of Object.entries(RIOT_ACCOUNTS_MAP)) {
        if (!active || !config) continue;
        try {
          const ranked = await fetchLoLRank(config.gameName, config.tagLine, config.region);
          if (active) {
            setLolRankMap(prev => ({ ...prev, [id]: ranked }));
          }
        } catch {
          // Keep default fallback Elo if Riot API fails
        }
        await new Promise(resolve => setTimeout(resolve, 150));
      }
    };
    loadLolRanks();
    return () => { active = false; };
  }, []);

  const togglePlayer = (id: string) => {
    setSelectedPlayers(prev => {
      if (prev.includes(id)) {
        return prev.filter(pId => pId !== id);
      }
      return [...prev, id];
    });
    setTeamA(null);
    setTeamB(null);
    setMatchMeta(null);
  };

  const selectRandomTen = () => {
    const shuffled = [...friends].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 10).map(f => f.id);
    setSelectedPlayers(selected);
    setTeamA(null);
    setTeamB(null);
    setMatchMeta(null);
  };

  const clearSelection = () => {
    setSelectedPlayers([]);
    setTeamA(null);
    setTeamB(null);
    setMatchMeta(null);
  };

  const getCs2Points = (id: string): number => {
    const entry = cs2Leaderboard.find(l => l.playerId === id);
    return entry ? entry.points : 1000;
  };

  const balanceCS2Teams = (selectedIds: string[]): { teamA: typeof friends; teamB: typeof friends } => {
    const activePlayers = friends.filter(f => selectedIds.includes(f.id));
    let bestDifference = Infinity;
    let bestSplits: { teamA: typeof friends; teamB: typeof friends }[] = [];

    const combine = (arr: typeof friends, k: number): typeof friends[] => {
      const result: typeof friends[] = [];
      const helper = (start: number, combo: typeof friends) => {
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
    };

    const k = Math.floor(activePlayers.length / 2);
    const combos = combine(activePlayers, k);

    for (const teamACombo of combos) {
      const teamBCombo = activePlayers.filter(p => !teamACombo.some(ta => ta.id === p.id));
      const sumA = teamACombo.reduce((sum, p) => sum + getCs2Points(p.id), 0);
      const sumB = teamBCombo.reduce((sum, p) => sum + getCs2Points(p.id), 0);
      const diff = Math.abs(sumA - sumB);

      if (diff < bestDifference) {
        bestDifference = diff;
        bestSplits = [{ teamA: teamACombo, teamB: teamBCombo }];
      } else if (diff === bestDifference) {
        bestSplits.push({ teamA: teamACombo, teamB: teamBCombo });
      }
    }

    return bestSplits[Math.floor(Math.random() * bestSplits.length)];
  };

  const generateTeams = useCallback(() => {
    if (selectedPlayers.length < 2) return;

    setIsGenerating(true);
    setTimeout(() => {
      if (gameMode === 'cs2') {
        const balanced = balanceCS2Teams(selectedPlayers);
        const eloA = balanced.teamA.reduce((sum, p) => sum + getCs2Points(p.id), 0);
        const eloB = balanced.teamB.reduce((sum, p) => sum + getCs2Points(p.id), 0);

        setTeamA({ players: balanced.teamA, totalElo: eloA });
        setTeamB({ players: balanced.teamB, totalElo: eloB });
        setMatchMeta(null);
      } else {
        const activePlayers = friends.filter(f => selectedPlayers.includes(f.id));
        const balanced = balanceTeamsByStars(activePlayers, 'lol');

        setTeamA({
          players: balanced.teamA,
          roles: balanced.rolesA,
          totalStars: balanced.totalStarsA,
        });
        setTeamB({
          players: balanced.teamB,
          roles: balanced.rolesB,
          totalStars: balanced.totalStarsB,
        });
        setMatchMeta({
          maxLaneDiff: balanced.maxLaneDiff,
          allWithinOneStar: balanced.allWithinOneStar,
        });
      }

      setSelectedMap(gameMode === 'lol'
        ? 'Grieta del Invocador'
        : CS2_MAPS[Math.floor(Math.random() * CS2_MAPS.length)]
      );
      setIsGenerating(false);
    }, 850);
  }, [gameMode, selectedPlayers]);

  const sortedFriends = [...friends].sort((a, b) => a.nickname.localeCompare(b.nickname));

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-16">
      {/* Header */}
      <div className="relative overflow-hidden py-8">
        <div className="absolute inset-0 bg-gradient-to-b from-[#00ff88]/10 to-transparent" />
        <div className="relative z-10 text-center px-4">
          <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-black text-white font-['Orbitron']">
            <span className="text-[#00ff88]">RANDOMIZER</span>
          </motion.h1>
          <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
            className="text-gray-400 mt-3">Selecciona los jugadores para formar equipos equilibrados</motion.p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-20">
        {/* Mode selector */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
          className="flex justify-center gap-4 mb-8">
          <button onClick={() => { setGameMode('lol'); setTeamA(null); setTeamB(null); }}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${gameMode === 'lol' ? 'bg-[#0BC6E3] text-black scale-105' : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}>
            <Swords size={16} /> League of Legends
          </button>
          <button onClick={() => { setGameMode('cs2'); setTeamA(null); setTeamB(null); }}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${gameMode === 'cs2' ? 'bg-[#F5A623] text-black scale-105' : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}>
            <Trophy size={16} /> Counter-Strike 2
          </button>
        </motion.div>

        {/* Player Selection Area */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 mb-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h3 className="text-white font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <Users size={16} className="text-[#00ff88]" />
              Pool de Jugadores
              <span className={`px-2 py-0.5 rounded text-xs font-black ${selectedPlayers.length >= 2 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                ({selectedPlayers.length} Seleccionados)
              </span>
            </h3>

            <div className="flex gap-2">
              <button
                onClick={selectRandomTen}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-xs font-semibold transition-all"
              >
                Elegir 10 Aleatorios
              </button>
              <button
                onClick={clearSelection}
                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg text-xs font-semibold transition-all"
              >
                Limpiar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {sortedFriends.map((player) => {
              const isSelected = selectedPlayers.includes(player.id);
              const stars = getPlayerStars(player.id, 'general');
              const cs2Points = getCs2Points(player.id);

              return (
                <div
                  key={player.id}
                  onClick={() => togglePlayer(player.id)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center gap-2 relative overflow-hidden select-none ${isSelected
                    ? 'bg-[#00ff88]/5 border-[#00ff88]/40 hover:bg-[#00ff88]/10'
                    : 'bg-white/[0.01] border-white/5 hover:border-white/20 hover:bg-white/[0.03]'
                    }`}
                >
                  <img src={player.foto} alt={player.nickname} className="w-8 h-8 rounded-full object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-semibold truncate ${isSelected ? 'text-[#00ff88]' : 'text-gray-300'}`}>{player.nickname}</p>
                    {gameMode === 'lol' ? (
                      <p className="text-[10px] text-yellow-400/90 font-semibold flex items-center gap-1">
                        <Star size={10} className="fill-yellow-400 text-yellow-400" />
                        {formatStars(stars)}
                      </p>
                    ) : (
                      <p className="text-[9px] text-gray-500 font-medium">Elo: {cs2Points}</p>
                    )}
                  </div>
                  {isSelected && (
                    <div className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#00ff88] rounded-full flex items-center justify-center text-black">
                      <Check size={8} strokeWidth={4} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Generate Button */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
          className="text-center mb-12">
          <button
            onClick={generateTeams}
            disabled={isGenerating || selectedPlayers.length < 2}
            className="px-10 py-4 bg-[#00ff88] text-black font-black text-lg rounded-xl hover:bg-[#00cc6a] transition-all hover:scale-105 disabled:opacity-30 disabled:hover:scale-100 flex items-center gap-3 mx-auto"
          >
            {isGenerating ? <RotateCcw size={20} className="animate-spin" /> : <Shuffle size={20} />}
            {isGenerating
              ? 'Generando...'
              : selectedPlayers.length >= 2
                ? (teamA ? 'Re-Generar Equipos' : 'Generar Equipos')
                : 'Selecciona al menos 2 jugadores'}
          </button>
        </motion.div>

        {/* Teams Display */}
        <AnimatePresence>
          {teamA && teamB && selectedMap && (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }} className="space-y-8">

              {/* Bracket */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">

                {/* Team A */}
                <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}
                  className="bg-gradient-to-br from-red-500/10 to-red-900/10 rounded-2xl border border-red-500/20 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Users size={18} className="text-red-400" />
                      <h3 className="text-red-400 font-black text-lg font-['Orbitron']">EQUIPO A</h3>
                    </div>
                    {gameMode === 'lol' && teamA.totalStars !== undefined && (
                      <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded flex items-center gap-1">
                        <Star size={10} className="fill-yellow-400 text-yellow-400" />
                        {formatStars(teamA.totalStars)}
                      </span>
                    )}
                    {gameMode === 'cs2' && teamA.totalElo !== undefined && (
                      <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded">
                        Elo Total: {teamA.totalElo.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {teamA.players.map((p, i) => (
                      <motion.div key={p.id} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.08 }}
                        className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.02]">
                        <img src={p.foto} alt={p.nickname} className="w-8 h-8 rounded-full object-cover border border-red-500/30" />
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-semibold truncate">{p.nickname}</p>
                          {gameMode === 'lol' ? (
                            lolRankMap[p.id] ? (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <img
                                  src={`https://opgg-static.akamaized.net/images/medals_new/${lolRankMap[p.id]!.tier.toLowerCase()}.png`}
                                  alt={lolRankMap[p.id]!.tier}
                                  className="w-7 h-7 object-contain"
                                />
                                <span className="text-xs font-semibold text-[#00ff88]">
                                  {lolRankMap[p.id]!.tier} {lolRankMap[p.id]!.rank}
                                </span>
                              </div>
                            ) : (
                              <p className="text-[11px] text-gray-500">Unranked</p>
                            )
                          ) : (
                            <p className="text-[10px] text-gray-500 font-medium">Elo: {getCs2Points(p.id)}</p>
                          )}
                        </div>
                        {gameMode === 'lol' && teamA.roles && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-yellow-400 font-bold flex items-center gap-0.5">
                              <Star size={10} className="fill-yellow-400 text-yellow-400" />
                              {formatStars(getPlayerStars(p.id, ROLE_TO_STAR_KEY[teamA.roles[i]] ?? 'general'))}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-bold">{teamA.roles[i]}</span>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* VS + Map & Elo Balance Status */}
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4, type: 'spring' }}
                  className="text-center space-y-4">
                  <div className="text-5xl font-black text-[#00ff88] font-['Orbitron']">VS</div>

                  {gameMode === 'lol' && matchMeta && teamA.totalStars !== undefined && teamB.totalStars !== undefined && (
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${matchMeta.allWithinOneStar
                      ? 'bg-green-500/10 border-green-500/30 text-green-400'
                      : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                      }`}>
                      <Scale size={12} />
                      {matchMeta.allWithinOneStar
                        ? `Equilibrado (≤ 1★ por duelo • Dif: ${formatStars(Math.abs(teamA.totalStars - teamB.totalStars))}★)`
                        : `Mejor posible (Máx duelo: ${formatStars(matchMeta.maxLaneDiff)}★)`}
                    </div>
                  )}
                  {gameMode === 'cs2' && teamA.totalElo !== undefined && teamB.totalElo !== undefined && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold">
                      <Scale size={12} />
                      Equilibrado (Dif: {Math.abs(teamA.totalElo - teamB.totalElo)} pts)
                    </div>
                  )}

                  <div className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.05] border border-[#00ff88]/30">
                    <Map size={18} className="text-[#00ff88]" />
                    <div>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">Mapa</p>
                      <p className="text-white font-bold text-sm">{selectedMap}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
                    <span>{teamA.players.length} vs {teamB.players.length}</span>
                    <span>•</span>
                    <span>{gameMode.toUpperCase()}</span>
                  </div>
                </motion.div>

                {/* Team B */}
                <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}
                  className="bg-gradient-to-br from-blue-500/10 to-blue-900/10 rounded-2xl border border-blue-500/20 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Users size={18} className="text-blue-400" />
                      <h3 className="text-blue-400 font-black text-lg font-['Orbitron']">EQUIPO B</h3>
                    </div>
                    {gameMode === 'lol' && teamB.totalStars !== undefined && (
                      <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded flex items-center gap-1">
                        <Star size={10} className="fill-yellow-400 text-yellow-400" />
                        {formatStars(teamB.totalStars)}
                      </span>
                    )}
                    {gameMode === 'cs2' && teamB.totalElo !== undefined && (
                      <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                        Elo Total: {teamB.totalElo.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {teamB.players.map((p, i) => (
                      <motion.div key={p.id} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.08 }}
                        className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.02]">
                        <img src={p.foto} alt={p.nickname} className="w-8 h-8 rounded-full object-cover border border-blue-500/30" />
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-semibold truncate">{p.nickname}</p>
                          {gameMode === 'lol' ? (
                            lolRankMap[p.id] ? (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <img
                                  src={`https://opgg-static.akamaized.net/images/medals_new/${lolRankMap[p.id]!.tier.toLowerCase()}.png`}
                                  alt={lolRankMap[p.id]!.tier}
                                  className="w-7 h-7 object-contain"
                                />
                                <span className="text-xs font-semibold text-[#00ff88]">
                                  {lolRankMap[p.id]!.tier} {lolRankMap[p.id]!.rank}
                                </span>
                              </div>
                            ) : (
                              <p className="text-[11px] text-gray-500">Unranked</p>
                            )
                          ) : (
                            <p className="text-[10px] text-gray-500 font-medium">Elo: {getCs2Points(p.id)}</p>
                          )}
                        </div>
                        {gameMode === 'lol' && teamB.roles && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-yellow-400 font-bold flex items-center gap-0.5">
                              <Star size={10} className="fill-yellow-400 text-yellow-400" />
                              {formatStars(getPlayerStars(p.id, ROLE_TO_STAR_KEY[teamB.roles[i]] ?? 'general'))}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-bold">{teamB.roles[i]}</span>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

              </div>

              {/* Matchup lines */}
              <div className="hidden md:block relative h-4">
                <div className="absolute left-[33.33%] right-[33.33%] top-1/2 h-[2px] bg-gradient-to-r from-red-500/30 via-[#00ff88]/30 to-blue-500/30" />
                <div className="absolute left-[33.33%] top-0 w-3 h-3 rounded-full bg-red-500 -translate-x-1/2" />
                <div className="absolute right-[33.33%] top-0 w-3 h-3 rounded-full bg-blue-500 translate-x-1/2" />
                <div className="absolute left-1/2 top-0 w-3 h-3 rounded-full bg-[#00ff88] -translate-x-1/2" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
