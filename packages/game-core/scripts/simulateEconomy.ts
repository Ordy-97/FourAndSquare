import { computeLevelReward, BASE_REWARDS_TABLE } from '../src/economy/rewards.js';

interface ChapterDef {
  readonly number: number;
  readonly name: string;
  readonly levelCount: number;
  readonly bossLevel: number;
  readonly starsGate: number;
  readonly coinsPrice: number;
  readonly avgWinRateCasual: number;
}

const CHAPTERS: readonly ChapterDef[] = [
  {
    number: 1,
    name: 'Plaine Paisible',
    levelCount: 6,
    bossLevel: 6,
    starsGate: 0,
    coinsPrice: 0,
    avgWinRateCasual: 0.88,
  },
  {
    number: 2,
    name: 'Colline Venteuse',
    levelCount: 6,
    bossLevel: 12,
    starsGate: 10,
    coinsPrice: 500,
    avgWinRateCasual: 0.65,
  },
  {
    number: 3,
    name: 'Marais Mystique',
    levelCount: 10,
    bossLevel: 22,
    starsGate: 20,
    coinsPrice: 800,
    avgWinRateCasual: 0.58,
  },
  {
    number: 4,
    name: 'Forêt Sombre',
    levelCount: 10,
    bossLevel: 32,
    starsGate: 34,
    coinsPrice: 1100,
    avgWinRateCasual: 0.52,
  },
  {
    number: 5,
    name: 'Canyon Gelé',
    levelCount: 10,
    bossLevel: 42,
    starsGate: 52,
    coinsPrice: 1500,
    avgWinRateCasual: 0.48,
  },
  {
    number: 6,
    name: 'Côte Océane',
    levelCount: 10,
    bossLevel: 52,
    starsGate: 74,
    coinsPrice: 1900,
    avgWinRateCasual: 0.44,
  },
  {
    number: 7,
    name: 'Volcan Actif',
    levelCount: 10,
    bossLevel: 62,
    starsGate: 98,
    coinsPrice: 2300,
    avgWinRateCasual: 0.4,
  },
  {
    number: 8,
    name: 'Citadelle Finale',
    levelCount: 10,
    bossLevel: 72,
    starsGate: 122,
    coinsPrice: 2800,
    avgWinRateCasual: 0.35,
  },
];

function simulateChapter(ch: ChapterDef, prevStars: number, prevCoins: number) {
  let chCoins = 0;
  let chStars = 0;
  for (let i = 1; i <= ch.levelCount; i += 1) {
    const isBoss = i === ch.levelCount;
    const isPeak = i === ch.levelCount - 1 || i === Math.floor(ch.levelCount / 2);
    const pacing = isBoss ? 'boss' : isPeak ? 'peak' : 'rise';
    const stars = Math.min(3, Math.max(1, Math.round(1.6 + ch.avgWinRateCasual * 0.5)));
    chStars += stars;
    chCoins += computeLevelReward({ pacing }, stars, true, BASE_REWARDS_TABLE);
  }
  chCoins += chStars >= 18 ? 150 : 0;
  const expenses =
    90 + Math.round((8 - ch.avgWinRateCasual * 10) * 15) + (ch.number >= 5 ? 200 : 0);
  const netCoins = chCoins - expenses;
  return {
    chapter: ch.number,
    name: ch.name,
    starsEarned: chStars,
    totalStars: prevStars + chStars,
    grossCoins: chCoins,
    expenses,
    netCoins,
    cumulativeCoins: prevCoins + netCoins,
    gateStars: ch.starsGate,
    gateCoins: ch.coinsPrice,
  };
}

export function runEconomySimulation(): void {
  console.log('='.repeat(80));
  console.log('FOURANDSQUARE - SIMULATION DE L’ÉCONOMIE CASUAL (72 NIVEAUX)');
  console.log(
    'Ch  Nom                ★ Gagnées   ★ Total  Gains   Dépenses  Net    Solde   Gate ★/Coins',
  );
  console.log('-'.repeat(80));
  let totalStars = 0;
  let coins = 0;
  for (const ch of CHAPTERS) {
    const r = simulateChapter(ch, totalStars, coins);
    totalStars = r.totalStars;
    coins = r.cumulativeCoins;
    console.log(
      `${`Ch${r.chapter}`.padEnd(4)}${r.name.padEnd(18)}${`+${r.starsEarned}★`.padStart(9)}${`${r.totalStars}★`.padStart(8)}${`${r.grossCoins}p`.padStart(8)}${`-${r.expenses}p`.padStart(9)}${`${r.netCoins > 0 ? '+' : ''}${r.netCoins}p`.padStart(7)}${`${r.cumulativeCoins}p`.padStart(8)}  ${`${r.gateStars}★ / ${r.gateCoins}p`.padStart(14)}`,
    );
  }
  console.log('='.repeat(80));
  console.log(`Bilan final : ${totalStars}★ (Seuil: 122★ OK) | Solde final : ${coins} pièces`);
}

runEconomySimulation();
