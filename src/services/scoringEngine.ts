// ============================================================================
// BALLA RONGDHONU ELEVEN - CRICKET SCORING ENGINE
// ============================================================================

import {
  DismissalType,
  ExtraType,
  EventType,
  MatchStatus,
  SyncStatus,
  getDefaultPowerplayConfig,
} from '../types';
import type {
  UUID,
  Match,
  Innings,
  Delivery,
  RunEvent,
  WicketEvent,
  InningsScore,
  FallOfWicket,
  Partnership,
  BowlerSpellStats,
  BatterInningsStats,
  MatchEvent,
  PowerplayPhase,
} from '../types';

// ---------------------------------------------------------------------------
// Pure, Framework-Agnostic Scoring State & Actions
// ---------------------------------------------------------------------------

export interface ScoringState {
  match: Match;
  currentInnings: Innings;
  striker: BatterInningsStats;
  nonStriker: BatterInningsStats;
  currentBowler: BowlerSpellStats;
  currentPartnership: Partnership;
  eventSequence: number;
  deviceId: string;
  isFreeHit: boolean;
  lastEvent: MatchEvent | null;
}

export type ScoringAction =
  | { type: 'SCORE_RUNS'; battingRuns: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 }
  | { type: 'SCORE_WIDE'; extraRuns?: 0 | 1 | 2 | 3 }
  | { type: 'SCORE_NO_BALL'; battingRuns?: 0 | 1 | 2 | 3 | 4 | 6 }
  | { type: 'SCORE_BYES'; runs: 1 | 2 | 3 | 4 }
  | { type: 'SCORE_LEG_BYES'; runs: 1 | 2 | 3 | 4 }
  | { type: 'SCORE_PENALTY'; runs: 5 }
  | { type: 'SCORE_WICKET'; wicket: WicketEvent }
  | { type: 'SCORE_WIDE_WICKET'; wicket: WicketEvent; extraRuns?: 0 | 1 | 2 | 3 }
  | { type: 'SCORE_NO_BALL_WICKET'; wicket: WicketEvent; battingRuns?: 0 | 1 | 2 | 3 | 4 | 6 }
  | { type: 'CHANGE_STRIKER'; playerId: UUID }
  | { type: 'CHANGE_NON_STRIKER'; playerId: UUID }
  | { type: 'CHANGE_BOWLER'; playerId: UUID }
  | { type: 'SWAP_STRIKE' }
  | { type: 'END_INNINGS' }
  | { type: 'START_NEXT_INNINGS'; battingTeamId: UUID; bowlingTeamId: UUID; target?: number };

// ---------------------------------------------------------------------------
// Cricket Rule Constants & Pure Helpers
// ---------------------------------------------------------------------------

const BOWLER_CREDITED_DISMISSALS = new Set<DismissalType>([
  DismissalType.BOWLED,
  DismissalType.CAUGHT,
  DismissalType.CAUGHT_AND_BOWLED,
  DismissalType.LBW,
  DismissalType.STUMPED,
  DismissalType.HIT_WICKET,
]);

const FREE_HIT_ALLOWED_DISMISSALS = new Set<DismissalType>([
  DismissalType.RUN_OUT,
  DismissalType.HIT_BALL_TWICE,
  DismissalType.OBSTRUCTING_FIELD,
  DismissalType.RETIRED_OUT,
  DismissalType.RETIRED_HURT,
]);

const NO_BALL_ALLOWED_DISMISSALS = new Set<DismissalType>([
  DismissalType.RUN_OUT,
  DismissalType.HIT_BALL_TWICE,
  DismissalType.OBSTRUCTING_FIELD,
]);

const WIDE_ALLOWED_DISMISSALS = new Set<DismissalType>([
  DismissalType.STUMPED,
  DismissalType.RUN_OUT,
  DismissalType.HIT_WICKET,
  DismissalType.OBSTRUCTING_FIELD,
]);

export function isDismissalCreditedToBowler(dismissalType: DismissalType): boolean {
  return BOWLER_CREDITED_DISMISSALS.has(dismissalType);
}

export function calculateOversFromBalls(balls: number): number {
  const completedOvers = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return completedOvers + remainingBalls / 10;
}

function createBatterStats(playerId: UUID): BatterInningsStats {
  return {
    batterId: playerId,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    strikeRate: 0,
    isNotOut: true,
  };
}

function createBowlerStats(playerId: UUID): BowlerSpellStats {
  return {
    bowlerId: playerId,
    overs: 0,
    balls: 0,
    maidens: 0,
    runs: 0,
    wickets: 0,
    wides: 0,
    noBalls: 0,
    economy: 0,
    currentOverRuns: [],
    isCurrentOverMaiden: true,
  };
}

function createPartnership(
  batter1: UUID,
  batter2: UUID,
  deliveries: Delivery[]
): Partnership {
  const lastDelivery = deliveries[deliveries.length - 1];
  const over = lastDelivery ? Math.floor(lastDelivery.overNumber) : 0;
  const ball = lastDelivery ? (lastDelivery.ballNumber % 6) || 6 : 1;

  return {
    batter1Id: batter1,
    batter2Id: batter2,
    runs: 0,
    balls: 0,
    startOver: over,
    startBall: ball,
    isCurrent: true,
  };
}

function getNextSequenceNumber(match: Match): number {
  let maxSeq = 0;
  for (const innings of match.innings) {
    for (const delivery of innings.deliveries) {
      if (delivery.sequenceNumber > maxSeq) {
        maxSeq = delivery.sequenceNumber;
      }
    }
  }
  return maxSeq + 1;
}

function getOpeners(match: Match, battingTeamId: UUID): [UUID, UUID] {
  const playingXI =
    match.playingXI[battingTeamId === match.teamAId ? 'teamA' : 'teamB'];
  const openers = playingXI
    .filter(p => p.battingOrder === 1 || p.battingOrder === 2)
    .sort((a, b) => a.battingOrder - b.battingOrder)
    .map(p => p.playerId);

  if (openers.length >= 2) return [openers[0], openers[1]];
  const allBatters = playingXI.map(p => p.playerId);
  return [allBatters[0] ?? ('' as UUID), allBatters[1] ?? ('' as UUID)];
}

function getFirstBowler(
  match: Match,
  bowlingTeamId: UUID,
  strikerId: UUID,
  nonStrikerId: UUID
): UUID {
  const playingXI =
    match.playingXI[bowlingTeamId === match.teamAId ? 'teamA' : 'teamB'];
  const bowlers = playingXI.filter(
    p => p.playerId !== strikerId && p.playerId !== nonStrikerId
  );
  return bowlers[0]?.playerId || playingXI[0]?.playerId || ('' as UUID);
}

// ---------------------------------------------------------------------------
// State Initialization
// ---------------------------------------------------------------------------

export function createInitialScoringState(match: Match, deviceId: string): ScoringState {
  const clonedMatch: Match = {
    ...match,
    innings: match.innings.map(inn => ({
      ...inn,
      deliveries: [...inn.deliveries],
      score: {
        ...inn.score,
        extras: { ...inn.score.extras },
      },
      fallOfWickets: [...inn.fallOfWickets],
      partnerships: [...inn.partnerships],
    })),
  };

  const currentInnings = clonedMatch.innings[clonedMatch.currentInningsIndex];
  const openers = getOpeners(clonedMatch, currentInnings.battingTeamId);
  const striker = createBatterStats(openers[0]);
  const nonStriker = createBatterStats(openers[1]);
  const firstBowler = getFirstBowler(
    clonedMatch,
    currentInnings.bowlingTeamId,
    striker.batterId,
    nonStriker.batterId
  );
  const currentBowler = createBowlerStats(firstBowler);
  const currentPartnership = createPartnership(
    openers[0],
    openers[1],
    currentInnings.deliveries
  );

  return {
    match: clonedMatch,
    currentInnings,
    striker,
    nonStriker,
    currentBowler,
    currentPartnership,
    eventSequence: getNextSequenceNumber(clonedMatch),
    deviceId,
    isFreeHit: false,
    lastEvent: null,
  };
}

// ---------------------------------------------------------------------------
// Pure Delivery Processing
// ---------------------------------------------------------------------------

interface DeliveryContext {
  runEvent: RunEvent;
  isLegalDelivery: boolean;
  isBallFacedByBatter: boolean;
  bowlerRunsConceded: number;
  triggersFreeHit: boolean;
  preservesFreeHit: boolean;
}

function validateWicketsForDelivery(
  wickets: WicketEvent[],
  isFreeHit: boolean,
  deliveryKind: 'legal' | 'wide' | 'no_ball'
): void {
  for (const wicket of wickets) {
    if (isFreeHit && !FREE_HIT_ALLOWED_DISMISSALS.has(wicket.dismissalType)) {
      throw new Error(
        `Dismissal type "${wicket.dismissalType}" is not allowed on a free hit`
      );
    }
    if (deliveryKind === 'no_ball' && !NO_BALL_ALLOWED_DISMISSALS.has(wicket.dismissalType)) {
      throw new Error(
        `Dismissal type "${wicket.dismissalType}" is not allowed on a no-ball`
      );
    }
    if (deliveryKind === 'wide' && !WIDE_ALLOWED_DISMISSALS.has(wicket.dismissalType)) {
      throw new Error(
        `Dismissal type "${wicket.dismissalType}" is not allowed on a wide`
      );
    }
  }
}

function processDelivery(state: ScoringState, ctx: DeliveryContext): ScoringState {
  const { runEvent, isLegalDelivery, isBallFacedByBatter, bowlerRunsConceded } = ctx;

  // Clone mutable pieces
  const innings: Innings = {
    ...state.currentInnings,
    deliveries: [...state.currentInnings.deliveries],
    score: {
      ...state.currentInnings.score,
      extras: { ...state.currentInnings.score.extras },
    },
    fallOfWickets: [...state.currentInnings.fallOfWickets],
    partnerships: [...state.currentInnings.partnerships],
  };

  let striker: BatterInningsStats = { ...state.striker };
  let nonStriker: BatterInningsStats = { ...state.nonStriker };
  const bowler: BowlerSpellStats = {
    ...state.currentBowler,
    currentOverRuns: [...state.currentBowler.currentOverRuns],
  };
  let partnership: Partnership = { ...state.currentPartnership };

  // 1. Capture delivery metadata BEFORE updating ball counts/strike
  const legalBallsSoFar = innings.deliveries.filter(d => d.isLegalDelivery).length;
  const overNumber = Math.floor(legalBallsSoFar / 6);
  const deliveriesInCurrentOver = innings.deliveries.filter(
    d => d.overNumber === overNumber
  ).length;
  const ballNumber = deliveriesInCurrentOver + 1;

  const deliveryStrikerId = striker.batterId;
  const deliveryNonStrikerId = nonStriker.batterId;

  // 2. Update Innings Score
  innings.score.runs += runEvent.totalRuns;
  if (isLegalDelivery) {
    innings.score.balls += 1;
  }
  innings.score.overs = calculateOversFromBalls(innings.score.balls);
  innings.score.runRate =
    innings.score.balls > 0 ? (innings.score.runs * 6) / innings.score.balls : 0;

  for (const extra of runEvent.extras) {
    switch (extra.type) {
      case ExtraType.WIDE:
        innings.score.extras.wides += extra.runs;
        break;
      case ExtraType.NO_BALL:
        innings.score.extras.noBalls += extra.runs;
        break;
      case ExtraType.BYE:
        innings.score.extras.byes += extra.runs;
        break;
      case ExtraType.LEG_BYE:
        innings.score.extras.legByes += extra.runs;
        break;
      case ExtraType.PENALTY:
        innings.score.extras.penalties += extra.runs;
        break;
    }
  }
  innings.score.extras.total =
    innings.score.extras.wides +
    innings.score.extras.noBalls +
    innings.score.extras.byes +
    innings.score.extras.legByes +
    innings.score.extras.penalties;

  // 3. Update Striker Stats (only on deliveries where batter faces the ball)
  if (isBallFacedByBatter) {
    striker.runs += runEvent.battingRuns;
    striker.balls += 1;
    if (runEvent.battingRuns === 4) striker.fours += 1;
    if (runEvent.battingRuns === 6) striker.sixes += 1;
    striker.strikeRate = striker.balls > 0 ? (striker.runs / striker.balls) * 100 : 0;
  }

  // 4. Update Bowler Stats
  if (isLegalDelivery) {
    bowler.balls += 1;
    bowler.overs = calculateOversFromBalls(bowler.balls);
  }
  bowler.runs += bowlerRunsConceded;

  let hasBowlerExtra = false;
  for (const extra of runEvent.extras) {
    if (extra.type === ExtraType.WIDE) {
      bowler.wides += 1;
      hasBowlerExtra = true;
    } else if (extra.type === ExtraType.NO_BALL) {
      bowler.noBalls += 1;
      hasBowlerExtra = true;
    }
  }

  // Maiden tracking: only bowler-conceded runs (bat + wides + no-balls) spoil a maiden.
  // Byes/leg-byes do not spoil a maiden, but wides/no-balls do.
  bowler.currentOverRuns.push(bowlerRunsConceded);
  if (hasBowlerExtra || bowlerRunsConceded > 0) {
    bowler.isCurrentOverMaiden = false;
  }
  bowler.economy = bowler.balls > 0 ? (bowler.runs * 6) / bowler.balls : 0;

  // 5. Update Partnership
  partnership.runs += runEvent.totalRuns;
  if (isLegalDelivery) {
    partnership.balls += 1;
  }

  // 6. Strike Rotation from completed runs
  if (runEvent.strikeRotated) {
    [striker, nonStriker] = [nonStriker, striker];
    [partnership.batter1Id, partnership.batter2Id] = [
      partnership.batter2Id,
      partnership.batter1Id,
    ];
  }

  // 7. Handle Wickets
  for (const wicket of runEvent.wickets) {
    const countsAsTeamWicket = wicket.dismissalType !== DismissalType.RETIRED_HURT;
    const isBowlerWicket =
      wicket.isCreditedToBowler && isDismissalCreditedToBowler(wicket.dismissalType);

    if (countsAsTeamWicket) {
      const fow: FallOfWicket = {
        wicketNumber: innings.score.wickets + 1,
        runsAtFall: innings.score.runs,
        oversAtFall: innings.score.overs,
        outPlayerId: wicket.outPlayerId,
        bowlerId: isBowlerWicket ? wicket.bowlerId ?? bowler.bowlerId : undefined,
        partnershipRuns: partnership.runs,
        partnershipBalls: partnership.balls,
      };
      innings.fallOfWickets.push(fow);
      innings.score.wickets += 1;
    }

    // Finalize current partnership
    partnership.isCurrent = false;
    partnership.endOver = Math.floor(innings.score.overs);
    partnership.endBall = innings.score.balls % 6 || 6;
    innings.partnerships.push(partnership);

    // Determine which end was dismissed BEFORE replacing batter stats
    const strikerOut =
      wicket.runOutEnd === 'striker' ||
      (wicket.runOutEnd !== 'nonStriker' && wicket.outPlayerId === striker.batterId);
    const nonStrikerOut =
      wicket.runOutEnd === 'nonStriker' ||
      (!strikerOut && wicket.outPlayerId === nonStriker.batterId);

    let remainingBatterId = nonStriker.batterId;
    if (strikerOut) {
      striker.dismissal = wicket;
      striker.isNotOut = false;
      remainingBatterId = nonStriker.batterId;
      if (wicket.newBatterId) {
        striker = createBatterStats(wicket.newBatterId);
      }
    } else if (nonStrikerOut) {
      nonStriker.dismissal = wicket;
      nonStriker.isNotOut = false;
      remainingBatterId = striker.batterId;
      if (wicket.newBatterId) {
        nonStriker = createBatterStats(wicket.newBatterId);
      }
    }

    if (isBowlerWicket) {
      bowler.wickets += 1;
    }

    if (wicket.newBatterId) {
      partnership = createPartnership(
        remainingBatterId,
        wicket.newBatterId,
        innings.deliveries
      );
    }

    if (innings.score.wickets >= 10) {
      innings.isCompleted = true;
      innings.endTime = Date.now();
    }
  }

  // 8. Record Delivery
  const delivery: Delivery = {
    deliveryId: `del-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` as UUID,
    inningsNumber: innings.inningsNumber,
    overNumber,
    ballNumber,
    bowlerId: bowler.bowlerId,
    strikerId: deliveryStrikerId,
    nonStrikerId: deliveryNonStrikerId,
    runs: runEvent,
    isLegalDelivery,
    timestamp: Date.now(),
    sequenceNumber: state.eventSequence,
    eventId: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` as UUID,
  };
  innings.deliveries.push(delivery);

  // 9. Over Completion Check (6 legal balls in current over)
  const legalBallsInOver = innings.deliveries.filter(
    d => d.overNumber === overNumber && d.isLegalDelivery
  ).length;
  if (isLegalDelivery && legalBallsInOver >= 6) {
    [striker, nonStriker] = [nonStriker, striker];
    [partnership.batter1Id, partnership.batter2Id] = [
      partnership.batter2Id,
      partnership.batter1Id,
    ];
    if (bowler.isCurrentOverMaiden) {
      bowler.maidens += 1;
    }
    bowler.currentOverRuns = [];
    bowler.isCurrentOverMaiden = true;
  }

  // 10. Free-hit state transition
  const nextFreeHit = ctx.triggersFreeHit
    ? true
    : ctx.preservesFreeHit
      ? state.isFreeHit
      : false;

  // 11. Build MatchEvent and update Match
  const eventType = runEvent.isWicket ? EventType.WICKET_FALLEN : EventType.BALL_BOWLED;
  const event: MatchEvent = {
    eventId: delivery.eventId,
    matchId: state.match.matchId,
    sequenceNumber: delivery.sequenceNumber,
    eventType,
    timestamp: delivery.timestamp,
    previousStateHash: '',
    payload: {
      delivery,
      updatedScore: { ...innings.score, extras: { ...innings.score.extras } },
      updatedPartnership: { ...partnership },
      updatedBowlerStats: { ...bowler },
    },
    syncStatus: SyncStatus.PENDING,
    deviceId: state.deviceId,
    retryCount: 0,
  };

  const updatedInningsList = [...state.match.innings];
  updatedInningsList[state.match.currentInningsIndex] = innings;

  return {
    ...state,
    match: {
      ...state.match,
      innings: updatedInningsList,
    },
    currentInnings: innings,
    striker,
    nonStriker,
    currentBowler: bowler,
    currentPartnership: partnership,
    eventSequence: state.eventSequence + 1,
    isFreeHit: nextFreeHit,
    lastEvent: event,
  };
}

function processPenaltyRuns(state: ScoringState, runs: number): ScoringState {
  const innings: Innings = {
    ...state.currentInnings,
    score: {
      ...state.currentInnings.score,
      extras: { ...state.currentInnings.score.extras },
    },
  };

  innings.score.runs += runs;
  innings.score.extras.penalties += runs;
  innings.score.extras.total =
    innings.score.extras.wides +
    innings.score.extras.noBalls +
    innings.score.extras.byes +
    innings.score.extras.legByes +
    innings.score.extras.penalties;
  innings.score.runRate =
    innings.score.balls > 0 ? (innings.score.runs * 6) / innings.score.balls : 0;

  const partnership: Partnership = {
    ...state.currentPartnership,
    runs: state.currentPartnership.runs + runs,
  };

  const runEvent: RunEvent = {
    battingRuns: 0,
    extras: [{ type: ExtraType.PENALTY, runs, bowlerRuns: 0 }],
    wickets: [],
    penaltyRuns: runs,
    totalRuns: runs,
    isBoundary: false,
    isWicket: false,
    strikeRotated: false,
    completedRuns: 0,
  };

  const timestamp = Date.now();
  const eventId = `evt-${timestamp}-${Math.random().toString(36).slice(2, 9)}` as UUID;
  const dummyDelivery: Delivery = {
    deliveryId: `pen-${timestamp}-${Math.random().toString(36).slice(2, 9)}` as UUID,
    inningsNumber: innings.inningsNumber,
    overNumber: Math.floor(innings.score.balls / 6),
    ballNumber: (innings.score.balls % 6) || 0,
    bowlerId: state.currentBowler.bowlerId,
    strikerId: state.striker.batterId,
    nonStrikerId: state.nonStriker.batterId,
    runs: runEvent,
    isLegalDelivery: false,
    timestamp,
    sequenceNumber: state.eventSequence,
    eventId,
  };

  const event: MatchEvent = {
    eventId,
    matchId: state.match.matchId,
    sequenceNumber: state.eventSequence,
    eventType: EventType.BALL_BOWLED,
    timestamp,
    previousStateHash: '',
    payload: {
      delivery: dummyDelivery,
      updatedScore: { ...innings.score, extras: { ...innings.score.extras } },
      updatedPartnership: { ...partnership },
      updatedBowlerStats: { ...state.currentBowler },
    },
    syncStatus: SyncStatus.PENDING,
    deviceId: state.deviceId,
    retryCount: 0,
  };

  const updatedInningsList = [...state.match.innings];
  updatedInningsList[state.match.currentInningsIndex] = innings;

  return {
    ...state,
    match: {
      ...state.match,
      innings: updatedInningsList,
    },
    currentInnings: innings,
    currentPartnership: partnership,
    eventSequence: state.eventSequence + 1,
    lastEvent: event,
  };
}

// ---------------------------------------------------------------------------
// Pure Scoring Reducer
// ---------------------------------------------------------------------------

export function scoringReducer(state: ScoringState, action: ScoringAction): ScoringState {
  switch (action.type) {
    case 'SCORE_RUNS': {
      const { battingRuns } = action;
      const runEvent: RunEvent = {
        battingRuns,
        extras: [],
        wickets: [],
        penaltyRuns: 0,
        totalRuns: battingRuns,
        isBoundary: battingRuns === 4 || battingRuns === 6,
        isWicket: false,
        strikeRotated: battingRuns % 2 === 1,
        completedRuns: battingRuns,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: true,
        isBallFacedByBatter: true,
        bowlerRunsConceded: battingRuns,
        triggersFreeHit: false,
        preservesFreeHit: false,
      });
    }

    case 'SCORE_WIDE': {
      const extraRuns = action.extraRuns ?? 0;
      const totalWideRuns = 1 + extraRuns;
      const runEvent: RunEvent = {
        battingRuns: 0,
        extras: [
          {
            type: ExtraType.WIDE,
            runs: totalWideRuns,
            bowlerRuns: totalWideRuns,
          },
        ],
        wickets: [],
        penaltyRuns: 0,
        totalRuns: totalWideRuns,
        isBoundary: false,
        isWicket: false,
        strikeRotated: extraRuns % 2 === 1,
        completedRuns: extraRuns,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: false,
        isBallFacedByBatter: false,
        bowlerRunsConceded: totalWideRuns,
        triggersFreeHit: false,
        preservesFreeHit: true,
      });
    }

    case 'SCORE_NO_BALL': {
      const battingRuns = action.battingRuns ?? 0;
      const totalRuns = 1 + battingRuns;
      const runEvent: RunEvent = {
        battingRuns,
        extras: [
          {
            type: ExtraType.NO_BALL,
            runs: 1,
            bowlerRuns: 1,
          },
        ],
        wickets: [],
        penaltyRuns: 0,
        totalRuns,
        isBoundary: battingRuns === 4 || battingRuns === 6,
        isWicket: false,
        strikeRotated: battingRuns % 2 === 1,
        completedRuns: battingRuns,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: false,
        isBallFacedByBatter: true,
        bowlerRunsConceded: totalRuns,
        triggersFreeHit: true,
        preservesFreeHit: true,
      });
    }

    case 'SCORE_BYES': {
      const { runs } = action;
      const runEvent: RunEvent = {
        battingRuns: 0,
        extras: [{ type: ExtraType.BYE, runs, bowlerRuns: 0 }],
        wickets: [],
        penaltyRuns: 0,
        totalRuns: runs,
        isBoundary: runs === 4,
        isWicket: false,
        strikeRotated: runs % 2 === 1,
        completedRuns: runs,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: true,
        isBallFacedByBatter: true,
        bowlerRunsConceded: 0,
        triggersFreeHit: false,
        preservesFreeHit: false,
      });
    }

    case 'SCORE_LEG_BYES': {
      const { runs } = action;
      const runEvent: RunEvent = {
        battingRuns: 0,
        extras: [{ type: ExtraType.LEG_BYE, runs, bowlerRuns: 0 }],
        wickets: [],
        penaltyRuns: 0,
        totalRuns: runs,
        isBoundary: runs === 4,
        isWicket: false,
        strikeRotated: runs % 2 === 1,
        completedRuns: runs,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: true,
        isBallFacedByBatter: true,
        bowlerRunsConceded: 0,
        triggersFreeHit: false,
        preservesFreeHit: false,
      });
    }

    case 'SCORE_PENALTY': {
      return processPenaltyRuns(state, action.runs);
    }

    case 'SCORE_WICKET': {
      const { wicket } = action;
      validateWicketsForDelivery([wicket], state.isFreeHit, 'legal');

      const completedRuns = wicket.completedRuns as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
      // On a catch, batters do not cross (MCC Law 18.11)
      const strikeRotated =
        wicket.dismissalType === DismissalType.CAUGHT ||
        wicket.dismissalType === DismissalType.CAUGHT_AND_BOWLED
          ? false
          : completedRuns % 2 === 1;

      const runEvent: RunEvent = {
        battingRuns: completedRuns,
        extras: [],
        wickets: [wicket],
        penaltyRuns: 0,
        totalRuns: completedRuns,
        isBoundary: false,
        isWicket: true,
        strikeRotated,
        completedRuns,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: true,
        isBallFacedByBatter: true,
        bowlerRunsConceded: completedRuns,
        triggersFreeHit: false,
        preservesFreeHit: false,
      });
    }

    case 'SCORE_WIDE_WICKET': {
      const { wicket, extraRuns = 0 } = action;
      validateWicketsForDelivery([wicket], state.isFreeHit, 'wide');

      const totalWideRuns = 1 + extraRuns;
      const runEvent: RunEvent = {
        battingRuns: 0,
        extras: [
          {
            type: ExtraType.WIDE,
            runs: totalWideRuns,
            bowlerRuns: totalWideRuns,
          },
        ],
        wickets: [wicket],
        penaltyRuns: 0,
        totalRuns: totalWideRuns,
        isBoundary: false,
        isWicket: true,
        strikeRotated: extraRuns % 2 === 1,
        completedRuns: wicket.completedRuns,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: false,
        isBallFacedByBatter: false,
        bowlerRunsConceded: totalWideRuns,
        triggersFreeHit: false,
        preservesFreeHit: true,
      });
    }

    case 'SCORE_NO_BALL_WICKET': {
      const { wicket, battingRuns = 0 } = action;
      validateWicketsForDelivery([wicket], state.isFreeHit, 'no_ball');

      const totalRuns = 1 + battingRuns;
      const runEvent: RunEvent = {
        battingRuns,
        extras: [
          {
            type: ExtraType.NO_BALL,
            runs: 1,
            bowlerRuns: 1,
          },
        ],
        wickets: [wicket],
        penaltyRuns: 0,
        totalRuns,
        isBoundary: battingRuns === 4 || battingRuns === 6,
        isWicket: true,
        strikeRotated: battingRuns % 2 === 1,
        completedRuns: wicket.completedRuns,
      };
      return processDelivery(state, {
        runEvent,
        isLegalDelivery: false,
        isBallFacedByBatter: true,
        bowlerRunsConceded: totalRuns,
        triggersFreeHit: true,
        preservesFreeHit: true,
      });
    }

    case 'CHANGE_STRIKER': {
      const striker = createBatterStats(action.playerId);
      const partnership = createPartnership(
        striker.batterId,
        state.nonStriker.batterId,
        state.currentInnings.deliveries
      );
      return { ...state, striker, currentPartnership: partnership };
    }

    case 'CHANGE_NON_STRIKER': {
      const nonStriker = createBatterStats(action.playerId);
      const partnership = createPartnership(
        state.striker.batterId,
        nonStriker.batterId,
        state.currentInnings.deliveries
      );
      return { ...state, nonStriker, currentPartnership: partnership };
    }

    case 'CHANGE_BOWLER': {
      const prevBowler = { ...state.currentBowler };
      if (prevBowler.isCurrentOverMaiden && prevBowler.currentOverRuns.length >= 6) {
        prevBowler.maidens += 1;
      }
      return {
        ...state,
        currentBowler: createBowlerStats(action.playerId),
      };
    }

    case 'SWAP_STRIKE': {
      return {
        ...state,
        striker: state.nonStriker,
        nonStriker: state.striker,
        currentPartnership: {
          ...state.currentPartnership,
          batter1Id: state.currentPartnership.batter2Id,
          batter2Id: state.currentPartnership.batter1Id,
        },
      };
    }

    case 'END_INNINGS': {
      const innings: Innings = {
        ...state.currentInnings,
        isCompleted: true,
        endTime: Date.now(),
        partnerships: [...state.currentInnings.partnerships],
      };
      let partnership = { ...state.currentPartnership };
      if (partnership.isCurrent) {
        partnership = {
          ...partnership,
          isCurrent: false,
          endOver: Math.floor(innings.score.overs),
          endBall: innings.score.balls % 6 || 6,
        };
        innings.partnerships.push(partnership);
      }

      const bowler = { ...state.currentBowler };
      if (bowler.isCurrentOverMaiden && bowler.currentOverRuns.length >= 6) {
        bowler.maidens += 1;
      }

      const updatedInningsList = [...state.match.innings];
      updatedInningsList[state.match.currentInningsIndex] = innings;

      return {
        ...state,
        match: { ...state.match, innings: updatedInningsList },
        currentInnings: innings,
        currentPartnership: partnership,
        currentBowler: bowler,
      };
    }

    case 'START_NEXT_INNINGS': {
      const inningsNumber = (state.currentInnings.inningsNumber + 1) as 1 | 2 | 3 | 4;
      const newInnings: Innings = {
        inningsNumber,
        battingTeamId: action.battingTeamId,
        bowlingTeamId: action.bowlingTeamId,
        overs: state.match.overs,
        target: action.target,
        deliveries: [],
        score: {
          runs: 0,
          wickets: 0,
          overs: 0,
          balls: 0,
          extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalties: 0, total: 0 },
          runRate: 0,
        },
        fallOfWickets: [],
        partnerships: [],
        startTime: Date.now(),
        isCompleted: false,
        isDeclared: false,
        isFollowOn: false,
      };

      const updatedMatch: Match = {
        ...state.match,
        innings: [...state.match.innings, newInnings],
        currentInningsIndex: inningsNumber - 1,
      };

      const openers = getOpeners(updatedMatch, action.battingTeamId);
      const striker = createBatterStats(openers[0]);
      const nonStriker = createBatterStats(openers[1]);
      const firstBowler = getFirstBowler(
        updatedMatch,
        action.bowlingTeamId,
        striker.batterId,
        nonStriker.batterId
      );

      return {
        ...state,
        match: updatedMatch,
        currentInnings: newInnings,
        striker,
        nonStriker,
        currentBowler: createBowlerStats(firstBowler),
        currentPartnership: createPartnership(openers[0], openers[1], []),
        isFreeHit: false,
      };
    }
  }
}

// ---------------------------------------------------------------------------
// Scoring Engine Class (Stateful Wrapper over Pure Reducer)
// ---------------------------------------------------------------------------

export class ScoringEngine {
  private state: ScoringState;

  constructor(match: Match, deviceId: string) {
    this.state = createInitialScoringState(match, deviceId);
  }

  private dispatch(action: ScoringAction): MatchEvent {
    this.state = scoringReducer(this.state, action);
    return this.state.lastEvent!;
  }

  // -------------------------------------------------------------------------
  // Public API - Ball Scoring
  // -------------------------------------------------------------------------

  scoreRuns(battingRuns: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7): MatchEvent {
    return this.dispatch({ type: 'SCORE_RUNS', battingRuns });
  }

  scoreWide(battingRunsOnWide: 0 | 1 | 2 | 3 = 0): MatchEvent {
    return this.dispatch({ type: 'SCORE_WIDE', extraRuns: battingRunsOnWide });
  }

  scoreNoBall(battingRuns: 0 | 1 | 2 | 3 | 4 | 6 = 0): MatchEvent {
    return this.dispatch({ type: 'SCORE_NO_BALL', battingRuns });
  }

  scoreByes(runs: 1 | 2 | 3 | 4): MatchEvent {
    return this.dispatch({ type: 'SCORE_BYES', runs });
  }

  scoreLegByes(runs: 1 | 2 | 3 | 4): MatchEvent {
    return this.dispatch({ type: 'SCORE_LEG_BYES', runs });
  }

  scorePenalty(runs: 5): MatchEvent {
    return this.dispatch({ type: 'SCORE_PENALTY', runs });
  }

  scoreWicket(wicket: WicketEvent): MatchEvent {
    return this.dispatch({ type: 'SCORE_WICKET', wicket });
  }

  scoreWideWicket(wicket: WicketEvent, battingRunsOnWide: 0 | 1 | 2 | 3 = 0): MatchEvent {
    return this.dispatch({
      type: 'SCORE_WIDE_WICKET',
      wicket,
      extraRuns: battingRunsOnWide,
    });
  }

  scoreNoBallWicket(
    wicket: WicketEvent,
    battingRuns: 0 | 1 | 2 | 3 | 4 | 6 = 0
  ): MatchEvent {
    return this.dispatch({
      type: 'SCORE_NO_BALL_WICKET',
      wicket,
      battingRuns,
    });
  }

  // -------------------------------------------------------------------------
  // Innings Management
  // -------------------------------------------------------------------------

  endInnings(): void {
    this.state = scoringReducer(this.state, { type: 'END_INNINGS' });
  }

  startNextInnings(battingTeamId: UUID, bowlingTeamId: UUID, target?: number): Innings {
    this.state = scoringReducer(this.state, {
      type: 'START_NEXT_INNINGS',
      battingTeamId,
      bowlingTeamId,
      target,
    });
    return this.state.currentInnings;
  }

  // -------------------------------------------------------------------------
  // Player Changes
  // -------------------------------------------------------------------------

  changeStriker(newStrikerId: UUID): void {
    this.state = scoringReducer(this.state, {
      type: 'CHANGE_STRIKER',
      playerId: newStrikerId,
    });
  }

  changeNonStriker(newNonStrikerId: UUID): void {
    this.state = scoringReducer(this.state, {
      type: 'CHANGE_NON_STRIKER',
      playerId: newNonStrikerId,
    });
  }

  changeBowler(newBowlerId: UUID): void {
    this.state = scoringReducer(this.state, {
      type: 'CHANGE_BOWLER',
      playerId: newBowlerId,
    });
  }

  swapStrike(): void {
    this.state = scoringReducer(this.state, { type: 'SWAP_STRIKE' });
  }

  // -------------------------------------------------------------------------
  // Undo / Edit
  // -------------------------------------------------------------------------

  undoLastBall(): { event: MatchEvent; reverted: boolean } | null {
    if (this.state.currentInnings.deliveries.length === 0) return null;

    const deliveries = [...this.state.currentInnings.deliveries];
    const lastDelivery = deliveries.pop()!;

    const updatedInnings: Innings = {
      ...this.state.currentInnings,
      deliveries,
    };
    const updatedInningsList = [...this.state.match.innings];
    updatedInningsList[this.state.match.currentInningsIndex] = updatedInnings;

    const seq = this.state.eventSequence;
    this.state = {
      ...this.state,
      match: { ...this.state.match, innings: updatedInningsList },
      currentInnings: updatedInnings,
      eventSequence: seq + 1,
    };

    return {
      event: {
        eventId: `undo-${Date.now()}` as UUID,
        matchId: this.state.match.matchId,
        sequenceNumber: seq,
        eventType: EventType.UNDO,
        timestamp: Date.now(),
        previousStateHash: '',
        payload: {
          undoneEventId: lastDelivery.eventId,
          undoneEventType: EventType.BALL_BOWLED,
          restoredState: null,
        },
        syncStatus: SyncStatus.PENDING,
        deviceId: this.state.deviceId,
        retryCount: 0,
      },
      reverted: true,
    };
  }

  // -------------------------------------------------------------------------
  // Getters
  // -------------------------------------------------------------------------

  getState(): ScoringState {
    return this.state;
  }

  isFreeHitActive(): boolean {
    return this.state.isFreeHit;
  }

  getMatch(): Match {
    return this.state.match;
  }

  getCurrentInnings(): Innings {
    return this.state.currentInnings;
  }

  getStriker(): BatterInningsStats {
    return { ...this.state.striker };
  }

  getNonStriker(): BatterInningsStats {
    return { ...this.state.nonStriker };
  }

  getCurrentBowler(): BowlerSpellStats {
    return { ...this.state.currentBowler };
  }

  getCurrentPartnership(): Partnership {
    return { ...this.state.currentPartnership };
  }

  getCurrentOverSummary(): Delivery[] {
    const legalBalls = this.state.currentInnings.deliveries.filter(
      d => d.isLegalDelivery
    ).length;
    const currentOver = Math.floor(legalBalls / 6);
    return this.state.currentInnings.deliveries.filter(
      d => d.overNumber === currentOver
    );
  }

  getRequiredRunRate(): number {
    const target = this.state.currentInnings.target;
    if (!target) return 0;
    const runsNeeded = target - this.state.currentInnings.score.runs;
    const totalBallsAllowed = this.state.currentInnings.overs * 6;
    const ballsRemaining = totalBallsAllowed - this.state.currentInnings.score.balls;
    if (ballsRemaining <= 0) return runsNeeded > 0 ? 999 : 0;
    return (runsNeeded * 6) / ballsRemaining;
  }

  getProjectedScore(): number {
    const rr = this.state.currentInnings.score.runRate;
    return Math.round(rr * this.state.currentInnings.overs);
  }

  // -------------------------------------------------------------------------
  // Powerplay
  // -------------------------------------------------------------------------

  getCurrentPowerplayPhase(): PowerplayPhase | null {
    const overs = this.state.currentInnings.score.overs;
    const config = this.state.match.powerplayOvers;
    if (!config) return null;

    const allPhases = [...config.mandatory, ...config.batting, ...config.bowling];
    return allPhases.find(p => overs >= p.startOver - 1 && overs < p.endOver) || null;
  }

  getPowerplayFieldersAllowed(): number {
    const phase = this.getCurrentPowerplayPhase();
    return phase?.maxFieldersOutside ?? 5;
  }
}

// ---------------------------------------------------------------------------
// Factory Functions
// ---------------------------------------------------------------------------

export function createScoringEngine(match: Match, deviceId: string): ScoringEngine {
  return new ScoringEngine(match, deviceId);
}

export function createNewMatch(
  matchId: UUID,
  teamAId: UUID,
  teamBId: UUID,
  overs: number,
  format: Match['format'],
  seasonId: UUID,
  tournamentId?: UUID,
  groundId?: UUID,
  officials?: Match['officials']
): Match {
  const powerplayConfig = getDefaultPowerplayConfig(overs);

  const now = Date.now();
  return {
    id: matchId,
    matchId,
    matchName: '',
    tournamentId,
    seasonId,
    teamAId,
    teamBId,
    matchDate: now,
    startTime: '',
    groundId: groundId || ('' as UUID),
    overs,
    format,
    powerplayOvers: powerplayConfig,
    officials,
    toss: undefined,
    playingXI: { teamA: [], teamB: [] },
    innings: [
      {
        inningsNumber: 1,
        battingTeamId: teamAId,
        bowlingTeamId: teamBId,
        overs,
        deliveries: [],
        score: {
          runs: 0,
          wickets: 0,
          overs: 0,
          balls: 0,
          extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalties: 0, total: 0 },
          runRate: 0,
        },
        fallOfWickets: [],
        partnerships: [],
        startTime: now,
        isCompleted: false,
        isDeclared: false,
        isFollowOn: false,
      },
    ],
    currentInningsIndex: 0,
    status: MatchStatus.SCHEDULED,
    dlsHistory: [],
    superOvers: [],
    isSynced: false,
    auditLog: [],
    createdAt: now,
    updatedAt: now,
    createdBy: '' as UUID,
    updatedBy: '' as UUID,
  };
}

// ---------------------------------------------------------------------------
// Scorecard Generation
// ---------------------------------------------------------------------------

export function generateScorecard(_match: Match): {
  teamA: { batters: any[]; bowlers: any[]; score: InningsScore; fow: FallOfWicket[] };
  teamB: { batters: any[]; bowlers: any[]; score: InningsScore; fow: FallOfWicket[] };
} {
  return {
    teamA: {
      batters: [],
      bowlers: [],
      score: {
        runs: 0,
        wickets: 0,
        overs: 0,
        balls: 0,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalties: 0, total: 0 },
        runRate: 0,
      },
      fow: [],
    },
    teamB: {
      batters: [],
      bowlers: [],
      score: {
        runs: 0,
        wickets: 0,
        overs: 0,
        balls: 0,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalties: 0, total: 0 },
        runRate: 0,
      },
      fow: [],
    },
  };
}
