import { describe, it, expect } from 'vitest';
import {
  createInitialScoringState,
  createNewMatch,
  createScoringEngine,
  scoringReducer,
} from '../scoringEngine';
import { DismissalType, MatchFormat, type Match, type UUID } from '../../types';

function makeTestMatch(): Match {
  const match = createNewMatch(
    'match-1' as UUID,
    'team-a' as UUID,
    'team-b' as UUID,
    20,
    MatchFormat.T20,
    'season-1' as UUID
  );

  match.playingXI = {
    teamA: Array.from({ length: 11 }, (_, i) => ({
      playerId: `a-${i + 1}` as UUID,
      battingOrder: i + 1,
      isCaptain: i === 0,
      isViceCaptain: false,
      isWicketkeeper: i === 1,
    })),
    teamB: Array.from({ length: 11 }, (_, i) => ({
      playerId: `b-${i + 1}` as UUID,
      battingOrder: i + 1,
      isCaptain: i === 0,
      isViceCaptain: false,
      isWicketkeeper: i === 1,
    })),
  };

  return match;
}

describe('scoringEngine (pure reducer & ScoringEngine)', () => {
  it('scores dot ball, single, 3 runs, and boundaries (4 & 6) with correct strike rotation', () => {
    const engine = createScoringEngine(makeTestMatch(), 'dev-1');

    // Ball 1: Dot ball
    engine.scoreRuns(0);
    expect(engine.getCurrentInnings().score.runs).toBe(0);
    expect(engine.getCurrentInnings().score.balls).toBe(1);
    expect(engine.getStriker().batterId).toBe('a-1');
    expect(engine.getStriker().balls).toBe(1);

    // Ball 2: Single -> rotates strike to a-2
    engine.scoreRuns(1);
    expect(engine.getCurrentInnings().score.runs).toBe(1);
    expect(engine.getCurrentInnings().score.balls).toBe(2);
    expect(engine.getStriker().batterId).toBe('a-2');
    expect(engine.getNonStriker().batterId).toBe('a-1');
    expect(engine.getNonStriker().runs).toBe(1);
    expect(engine.getNonStriker().balls).toBe(2);

    // Ball 3: 3 runs -> rotates strike back to a-1
    engine.scoreRuns(3);
    expect(engine.getCurrentInnings().score.runs).toBe(4);
    expect(engine.getStriker().batterId).toBe('a-1');
    expect(engine.getNonStriker().runs).toBe(3);

    // Ball 4: 4 runs -> boundary, strike stays with a-1
    engine.scoreRuns(4);
    expect(engine.getStriker().fours).toBe(1);
    expect(engine.getStriker().runs).toBe(5);
    expect(engine.getStriker().batterId).toBe('a-1');

    // Ball 5: 6 runs -> boundary, strike stays with a-1
    engine.scoreRuns(6);
    expect(engine.getStriker().sixes).toBe(1);
    expect(engine.getStriker().runs).toBe(11);
    expect(engine.getCurrentInnings().score.runs).toBe(14);
    expect(engine.getCurrentInnings().score.balls).toBe(5);
    expect(engine.getCurrentInnings().score.overs).toBe(0.5);
    expect(engine.getCurrentBowler().runs).toBe(14);
    expect(engine.getCurrentBowler().balls).toBe(5);
  });

  it('handles wides: 0 legal balls, 0 batter balls, charges bowler, rotates strike on odd extra runs', () => {
    const engine = createScoringEngine(makeTestMatch(), 'dev-1');

    // Standard wide (1 run)
    engine.scoreWide(0);
    expect(engine.getCurrentInnings().score.runs).toBe(1);
    expect(engine.getCurrentInnings().score.balls).toBe(0);
    expect(engine.getCurrentInnings().score.extras.wides).toBe(1);
    expect(engine.getStriker().balls).toBe(0);
    expect(engine.getStriker().runs).toBe(0);
    expect(engine.getStriker().batterId).toBe('a-1');
    expect(engine.getCurrentBowler().balls).toBe(0);
    expect(engine.getCurrentBowler().runs).toBe(1);
    expect(engine.getCurrentBowler().wides).toBe(1);

    // Wide + 1 run taken (2 wides total, 1 run crossed -> strike rotates)
    engine.scoreWide(1);
    expect(engine.getCurrentInnings().score.runs).toBe(3);
    expect(engine.getCurrentInnings().score.balls).toBe(0);
    expect(engine.getCurrentInnings().score.extras.wides).toBe(3);
    expect(engine.getStriker().batterId).toBe('a-2');
    expect(engine.getNonStriker().balls).toBe(0);
    expect(engine.getCurrentBowler().runs).toBe(3);
    expect(engine.getCurrentBowler().wides).toBe(2);
  });

  it('handles no-balls: 0 legal balls, 1 batter ball faced, bat runs to batter, 1 extra to extras', () => {
    const engine = createScoringEngine(makeTestMatch(), 'dev-1');

    // No-ball with 4 off the bat -> 5 team runs, 4 batter runs, 1 ball faced by batter, 0 bowler balls
    engine.scoreNoBall(4);
    const score = engine.getCurrentInnings().score;
    expect(score.runs).toBe(5);
    expect(score.balls).toBe(0);
    expect(score.extras.noBalls).toBe(1);
    expect(score.extras.total).toBe(1);

    expect(engine.getStriker().runs).toBe(4);
    expect(engine.getStriker().fours).toBe(1);
    expect(engine.getStriker().balls).toBe(1);
    expect(engine.getCurrentBowler().balls).toBe(0);
    expect(engine.getCurrentBowler().noBalls).toBe(1);
    expect(engine.getCurrentBowler().runs).toBe(5);
    expect(engine.isFreeHitActive()).toBe(true);
  });

  it('handles byes and leg-byes: legal ball, batter faces ball, 0 runs to batter or bowler', () => {
    const engine = createScoringEngine(makeTestMatch(), 'dev-1');

    engine.scoreByes(1);
    expect(engine.getCurrentInnings().score.runs).toBe(1);
    expect(engine.getCurrentInnings().score.balls).toBe(1);
    expect(engine.getCurrentInnings().score.extras.byes).toBe(1);
    // Strike rotated to a-2; a-1 faced 1 ball with 0 runs
    expect(engine.getStriker().batterId).toBe('a-2');
    expect(engine.getNonStriker().runs).toBe(0);
    expect(engine.getNonStriker().balls).toBe(1);
    expect(engine.getCurrentBowler().balls).toBe(1);
    expect(engine.getCurrentBowler().runs).toBe(0);

    engine.scoreLegByes(4);
    expect(engine.getCurrentInnings().score.runs).toBe(5);
    expect(engine.getCurrentInnings().score.balls).toBe(2);
    expect(engine.getCurrentInnings().score.extras.legByes).toBe(4);
    expect(engine.getStriker().runs).toBe(0);
    expect(engine.getStriker().balls).toBe(1);
    expect(engine.getCurrentBowler().balls).toBe(2);
    expect(engine.getCurrentBowler().runs).toBe(0);
  });

  it('handles penalty runs without incrementing any ball counters or bowler runs', () => {
    const engine = createScoringEngine(makeTestMatch(), 'dev-1');

    engine.scorePenalty(5);
    const score = engine.getCurrentInnings().score;
    expect(score.runs).toBe(5);
    expect(score.balls).toBe(0);
    expect(score.extras.penalties).toBe(5);
    expect(score.extras.total).toBe(5);
    expect(engine.getStriker().balls).toBe(0);
    expect(engine.getCurrentBowler().balls).toBe(0);
    expect(engine.getCurrentBowler().runs).toBe(0);
  });

  it('handles over completion, strike rotation edge cases, and maiden overs', () => {
    const engine = createScoringEngine(makeTestMatch(), 'dev-1');

    // Over 1: 5 dots + 1 bye -> 6 legal balls, 0 bowler runs => maiden over!
    // On 6th ball: 1 bye rotates strike (a-1 -> a-2), then end-of-over rotates strike (a-2 -> a-1)
    for (let i = 0; i < 5; i++) {
      engine.scoreRuns(0);
    }
    engine.scoreByes(1);

    expect(engine.getCurrentInnings().score.balls).toBe(6);
    expect(engine.getCurrentInnings().score.overs).toBe(1);
    expect(engine.getCurrentBowler().maidens).toBe(1);
    expect(engine.getStriker().batterId).toBe('a-1');

    // Over 2: new bowler, 5 dots + 2 runs on 6th ball -> end-of-over swaps strike (a-1 -> a-2)
    engine.changeBowler('b-2' as UUID);
    for (let i = 0; i < 5; i++) {
      engine.scoreRuns(0);
    }
    engine.scoreRuns(2);

    expect(engine.getCurrentInnings().score.balls).toBe(12);
    expect(engine.getCurrentInnings().score.overs).toBe(2);
    expect(engine.getCurrentBowler().maidens).toBe(0);
    expect(engine.getStriker().batterId).toBe('a-2');
  });

  it('handles wicket types, bowler attribution, and partnership continuity', () => {
    const engine = createScoringEngine(makeTestMatch(), 'dev-1');

    // 1. Bowled: credited to bowler, partnership uses remaining batter + new batter
    engine.scoreWicket({
      dismissalType: DismissalType.BOWLED,
      outPlayerId: 'a-1' as UUID,
      bowlerId: 'b-1' as UUID,
      fielderIds: [],
      completedRuns: 0,
      newBatterId: 'a-3' as UUID,
      isCreditedToBowler: true,
    });

    expect(engine.getCurrentInnings().score.wickets).toBe(1);
    expect(engine.getCurrentBowler().wickets).toBe(1);
    expect(engine.getStriker().batterId).toBe('a-3');
    expect(engine.getNonStriker().batterId).toBe('a-2');
    const partnership = engine.getCurrentPartnership();
    expect(new Set([partnership.batter1Id, partnership.batter2Id])).toEqual(
      new Set(['a-2', 'a-3'])
    );

    // 2. Run out: NOT credited to bowler even if isCreditedToBowler is mistakenly passed
    engine.scoreWicket({
      dismissalType: DismissalType.RUN_OUT,
      outPlayerId: 'a-2' as UUID,
      fielderIds: ['b-3' as UUID],
      runOutEnd: 'nonStriker',
      completedRuns: 0,
      newBatterId: 'a-4' as UUID,
      isCreditedToBowler: false,
    });

    expect(engine.getCurrentInnings().score.wickets).toBe(2);
    expect(engine.getCurrentBowler().wickets).toBe(1);
    expect(engine.getNonStriker().batterId).toBe('a-4');

    // 3. Stumped on a wide: credited to bowler, 0 legal balls
    engine.scoreWideWicket({
      dismissalType: DismissalType.STUMPED,
      outPlayerId: 'a-3' as UUID,
      bowlerId: 'b-1' as UUID,
      fielderIds: ['b-2' as UUID],
      completedRuns: 0,
      newBatterId: 'a-5' as UUID,
      isCreditedToBowler: true,
    });

    expect(engine.getCurrentInnings().score.wickets).toBe(3);
    expect(engine.getCurrentBowler().wickets).toBe(2);
    expect(engine.getCurrentInnings().score.balls).toBe(2);

    // 4. Retired hurt: does NOT increment team wickets
    engine.scoreWicket({
      dismissalType: DismissalType.RETIRED_HURT,
      outPlayerId: 'a-5' as UUID,
      fielderIds: [],
      completedRuns: 0,
      newBatterId: 'a-6' as UUID,
      isCreditedToBowler: false,
    });
    expect(engine.getCurrentInnings().score.wickets).toBe(3);
    expect(engine.getStriker().batterId).toBe('a-6');
  });

  it('enforces free-hit state across wides/no-balls and restricts dismissals', () => {
    let state = createInitialScoringState(makeTestMatch(), 'dev-1');

    // No-ball triggers free hit
    state = scoringReducer(state, { type: 'SCORE_NO_BALL', battingRuns: 0 });
    expect(state.isFreeHit).toBe(true);

    // Wide preserves free hit
    state = scoringReducer(state, { type: 'SCORE_WIDE', extraRuns: 0 });
    expect(state.isFreeHit).toBe(true);

    // Bowled is rejected on free hit
    expect(() =>
      scoringReducer(state, {
        type: 'SCORE_WICKET',
        wicket: {
          dismissalType: DismissalType.BOWLED,
          outPlayerId: 'a-1' as UUID,
          bowlerId: 'b-1' as UUID,
          fielderIds: [],
          completedRuns: 0,
          newBatterId: 'a-3' as UUID,
          isCreditedToBowler: true,
        },
      })
    ).toThrow(/free hit/i);

    // Run-out IS allowed on free hit and clears free hit since it's a legal delivery
    state = scoringReducer(state, {
      type: 'SCORE_WICKET',
      wicket: {
        dismissalType: DismissalType.RUN_OUT,
        outPlayerId: 'a-1' as UUID,
        fielderIds: ['b-1' as UUID],
        runOutEnd: 'striker',
        completedRuns: 0,
        newBatterId: 'a-3' as UUID,
        isCreditedToBowler: false,
      },
    });
    expect(state.isFreeHit).toBe(false);
    expect(state.currentInnings.score.wickets).toBe(1);
    expect(state.currentBowler.wickets).toBe(0);
  });
});
