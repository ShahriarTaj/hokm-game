import type { GameScore, RoundResult, SeatIndex, TeamId } from '@/types/game';
import { seatToTeam } from './trick';

export function calculateRoundScore(
  trickCountByTeam: Record<TeamId, number>,
  hakemSeat: SeatIndex,
  currentScore: GameScore,
  roundNumber: number
): RoundResult {
  const hakemTeam = seatToTeam(hakemSeat);
  const winnerTeam: TeamId = trickCountByTeam.A >= 7 ? 'A' : 'B';
  const loserTeam: TeamId = winnerTeam === 'A' ? 'B' : 'A';
  const loserTricks = trickCountByTeam[loserTeam];

  let pointsAwarded: number;
  let scoringType: 'normal' | 'kot' | 'hakem_koti';

  if (loserTricks === 0) {
    if (winnerTeam !== hakemTeam) {
      scoringType = 'hakem_koti';
      pointsAwarded = 3;
    } else {
      scoringType = 'kot';
      pointsAwarded = 2;
    }
  } else {
    scoringType = 'normal';
    pointsAwarded = 1;
  }

  const newScore: GameScore = {
    teamA: currentScore.teamA + (winnerTeam === 'A' ? pointsAwarded : 0),
    teamB: currentScore.teamB + (winnerTeam === 'B' ? pointsAwarded : 0),
  };

  return {
    roundNumber,
    winnerTeam,
    pointsAwarded,
    scoringType,
    tricksTeamA: trickCountByTeam.A,
    tricksTeamB: trickCountByTeam.B,
    newScore,
  };
}

export function getNextHakemSeat(
  currentHakemSeat: SeatIndex,
  winnerTeam: TeamId,
  hakemTeam: TeamId
): SeatIndex {
  if (hakemTeam === winnerTeam) return currentHakemSeat;
  return ((currentHakemSeat + 1) % 4) as SeatIndex;
}

export function checkGameOver(score: GameScore): TeamId | null {
  if (score.teamA >= 7) return 'A';
  if (score.teamB >= 7) return 'B';
  return null;
}
