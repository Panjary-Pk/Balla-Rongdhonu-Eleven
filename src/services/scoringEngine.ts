// ============================================================================
// BALLA RONGDHONU ELEVEN - CRICKET SCORING ENGINE
// ============================================================================

import {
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
  ExtraEvent,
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
// Scoring Engine Class
// ---------------------------------------------------------------------------

export class ScoringEngine {
  private match: Match;
  private currentInnings: Innings;
  private striker: BatterInningsStats;
  private nonStriker: BatterInningsStats;
  private currentBowler: BowlerSpellStats;
  private currentPartnership: Partnership;
  private eventSequence: number;
  private deviceId: string;

  constructor(match: Match, deviceId: string) {
    this.match = { ...match };
    this.currentInnings = { ...match.innings[match.currentInningsIndex] };
    this.deviceId = deviceId;
    this.eventSequence = this.getNextSequenceNumber();

    // Initialize striker/non-striker from playing XI
    const battingTeamId = this.currentInnings.battingTeamId;
    const openers = this.getOpeners(battingTeamId);
    this.striker = this.createBatterStats(openers[0]);
    this.nonStriker = this.createBatterStats(openers[1]);

    // Initialize bowler
    const bowlingTeamId = this.currentInnings.bowlingTeamId;
    const firstBowler = this.getFirstBowler(bowlingTeamId);
    this.currentBowler = this.createBowlerStats(firstBowler);

    // Initialize partnership
    this.currentPartnership = this.createPartnership(openers[0], openers[1]);
  }

  // -------------------------------------------------------------------------
  // Initialization Helpers
  // -------------------------------------------------------------------------

  private getNextSequenceNumber(): number {
    let maxSeq = 0;
    for (const innings of this.match.innings) {
      for (const delivery of innings.deliveries) {
        if (delivery.sequenceNumber > maxSeq) {
          maxSeq = delivery.sequenceNumber;
        }
      }
    }
    return maxSeq + 1;
  }

  private getOpeners(battingTeamId: UUID): [UUID, UUID] {
    const playingXI = this.match.playingXI[battingTeamId === this.match.teamAId ? 'teamA' : 'teamB'];
    const openers = playingXI
      .filter(p => p.battingOrder === 1 || p.battingOrder === 2)
      .sort((a, b) => a.battingOrder - b.battingOrder)
      .map(p => p.playerId);

    if (openers.length >= 2) return [openers[0], openers[1]];
    // Fallback: first two players
    const allBatters = playingXI.map(p => p.playerId);
    return [allBatters[0], allBatters[1]];
  }

  private getFirstBowler(bowlingTeamId: UUID): UUID {
    const playingXI = this.match.playingXI[bowlingTeamId === this.match.teamAId ? 'teamA' : 'teamB'];
    // Find first bowler (typically player with bowling role or captain assigns)
    const bowlers = playingXI.filter(p =>
      p.playerId !== this.striker.batterId && p.playerId !== this.nonStriker.batterId
    );
    return bowlers[0]?.playerId || playingXI[0]?.playerId || '' as UUID;
  }

  private createBatterStats(playerId: UUID): BatterInningsStats {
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

  private createBowlerStats(playerId: UUID): BowlerSpellStats {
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

  private createPartnership(batter1: UUID, batter2: UUID): Partnership {
    const over = this.currentInnings.deliveries.length > 0
      ? Math.floor(this.currentInnings.deliveries[this.currentInnings.deliveries.length - 1].overNumber)
      : 0;
    const ball = this.currentInnings.deliveries.length > 0
      ? (this.currentInnings.deliveries[this.currentInnings.deliveries.length - 1].ballNumber % 6) || 6
      : 1;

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

  // -------------------------------------------------------------------------
  // Public API - Ball Scoring
  // -------------------------------------------------------------------------

  /**
   * Score a standard run (0, 1, 2, 3, 4, 6)
   */
  scoreRuns(battingRuns: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7): MatchEvent {
    const extras: ExtraEvent[] = [];
    const wickets: WicketEvent[] = [];
    const isBoundary = battingRuns === 4 || battingRuns === 6;
    const completedRuns = battingRuns;
    const strikeRotated = battingRuns % 2 === 1;

    const runEvent: RunEvent = {
      battingRuns,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: battingRuns,
      isBoundary,
      isWicket: false,
      strikeRotated,
      completedRuns,
    };

    return this.processDelivery(runEvent, true);
  }

  /**
   * Score a wide
   */
  scoreWide(battingRunsOnWide: 0 | 1 | 2 | 3 = 0): MatchEvent {
    const extras: ExtraEvent[] = [{
      type: ExtraType.WIDE,
      runs: 1 + battingRunsOnWide, // 1 for wide + any runs
      bowlerRuns: 1 + battingRunsOnWide,
    }];
    const wickets: WicketEvent[] = [];
    const completedRuns = battingRunsOnWide;
    const strikeRotated = battingRunsOnWide % 2 === 1;

    const runEvent: RunEvent = {
      battingRuns: battingRunsOnWide,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: 1 + battingRunsOnWide,
      isBoundary: false,
      isWicket: false,
      strikeRotated,
      completedRuns,
    };

    return this.processDelivery(runEvent, false);
  }

  /**
   * Score a no ball
   */
  scoreNoBall(battingRuns: 0 | 1 | 2 | 3 | 4 | 6 = 1): MatchEvent {
    const isBoundary = battingRuns === 4 || battingRuns === 6;
    const extras: ExtraEvent[] = [{
      type: ExtraType.NO_BALL,
      runs: 1 + battingRuns, // 1 for no ball + batting runs
      bowlerRuns: 1 + battingRuns,
    }];
    const wickets: WicketEvent[] = [];
    const completedRuns = battingRuns;
    const strikeRotated = battingRuns % 2 === 1;

    const runEvent: RunEvent = {
      battingRuns,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: 1 + battingRuns,
      isBoundary,
      isWicket: false,
      strikeRotated,
      completedRuns,
    };

    return this.processDelivery(runEvent, false);
  }

  /**
   * Score byes
   */
  scoreByes(runs: 1 | 2 | 3 | 4): MatchEvent {
    const extras: ExtraEvent[] = [{
      type: ExtraType.BYE,
      runs,
      bowlerRuns: 0,
    }];
    const wickets: WicketEvent[] = [];
    const strikeRotated = runs % 2 === 1;

    const runEvent: RunEvent = {
      battingRuns: 0,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: runs,
      isBoundary: runs === 4,
      isWicket: false,
      strikeRotated,
      completedRuns: runs,
    };

    return this.processDelivery(runEvent, true);
  }

  /**
   * Score leg byes
   */
  scoreLegByes(runs: 1 | 2 | 3 | 4): MatchEvent {
    const extras: ExtraEvent[] = [{
      type: ExtraType.LEG_BYE,
      runs,
      bowlerRuns: 0,
    }];
    const wickets: WicketEvent[] = [];
    const strikeRotated = runs % 2 === 1;

    const runEvent: RunEvent = {
      battingRuns: 0,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: runs,
      isBoundary: runs === 4,
      isWicket: false,
      strikeRotated,
      completedRuns: runs,
    };

    return this.processDelivery(runEvent, true);
  }

  /**
   * Score penalty runs
   */
  scorePenalty(runs: 5): MatchEvent {
    const extras: ExtraEvent[] = [{
      type: ExtraType.PENALTY,
      runs,
      bowlerRuns: 0,
    }];
    const wickets: WicketEvent[] = [];

    const runEvent: RunEvent = {
      battingRuns: 0,
      extras,
      wickets,
      penaltyRuns: runs,
      totalRuns: runs,
      isBoundary: false,
      isWicket: false,
      strikeRotated: false,
      completedRuns: 0,
    };

    return this.processDelivery(runEvent, true);
  }

  /**
   * Score a wicket
   */
  scoreWicket(wicket: WicketEvent): MatchEvent {
    const extras: ExtraEvent[] = [];
    const wickets = [wicket];

    const completedRuns = wicket.completedRuns as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
    const runEvent: RunEvent = {
      battingRuns: completedRuns,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: completedRuns,
      isBoundary: false,
      isWicket: true,
      strikeRotated: completedRuns % 2 === 1,
      completedRuns,
    };

    return this.processDelivery(runEvent, true);
  }

  /**
   * Score wicket on wide
   */
  scoreWideWicket(wicket: WicketEvent, battingRunsOnWide: 0 | 1 | 2 | 3 = 0): MatchEvent {
    const extras: ExtraEvent[] = [{
      type: ExtraType.WIDE,
      runs: 1 + battingRunsOnWide,
      bowlerRuns: 1 + battingRunsOnWide,
    }];
    const wickets = [wicket];

    const completedRuns = wicket.completedRuns as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
    const runEvent: RunEvent = {
      battingRuns: battingRunsOnWide,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: 1 + battingRunsOnWide,
      isBoundary: false,
      isWicket: true,
      strikeRotated: battingRunsOnWide % 2 === 1,
      completedRuns,
    };

    return this.processDelivery(runEvent, false);
  }

  /**
   * Score wicket on no ball
   */
  scoreNoBallWicket(wicket: WicketEvent, battingRuns: 0 | 1 | 2 | 3 | 4 | 6 = 1): MatchEvent {
    const isBoundary = battingRuns === 4 || battingRuns === 6;
    const extras: ExtraEvent[] = [{
      type: ExtraType.NO_BALL,
      runs: 1 + battingRuns,
      bowlerRuns: 1 + battingRuns,
    }];
    const wickets = [wicket];

    const runEvent: RunEvent = {
      battingRuns,
      extras,
      wickets,
      penaltyRuns: 0,
      totalRuns: 1 + battingRuns,
      isBoundary,
      isWicket: true,
      strikeRotated: battingRuns % 2 === 1,
      completedRuns: wicket.completedRuns,
    };

    return this.processDelivery(runEvent, false);
  }

  // -------------------------------------------------------------------------
  // Core Delivery Processing
  // -------------------------------------------------------------------------

  private processDelivery(runEvent: RunEvent, isLegalDelivery: boolean): MatchEvent {
    // Update scores
    this.updateInningsScore(runEvent, isLegalDelivery);
    this.updateBatterStats(runEvent, isLegalDelivery);
    this.updateBowlerStats(runEvent, isLegalDelivery);
    this.updatePartnership(runEvent, isLegalDelivery);
    this.handleStrikeRotation(runEvent);
    this.handleWickets(runEvent);

    // Create delivery record
    const delivery = this.createDelivery(runEvent, isLegalDelivery);
    this.currentInnings.deliveries.push(delivery);

    // Check over completion
    this.checkOverCompletion();

    // Create match event
    const event = this.createMatchEvent(delivery, runEvent);

    // Update sequence
    this.eventSequence++;

    return event;
  }

  private updateInningsScore(runEvent: RunEvent): void {
    const score = this.currentInnings.score;
    score.runs += runEvent.totalRuns;
    score.balls += 1; // Will be adjusted for extras
    score.overs = this.calculateOvers(score.balls);
    score.runRate = score.overs > 0 ? (score.runs / score.overs) : 0;

    // Update extras
    for (const extra of runEvent.extras) {
      switch (extra.type) {
        case ExtraType.WIDE:
          score.extras.wides += 1;
          break;
        case ExtraType.NO_BALL:
          score.extras.noBalls += 1;
          break;
        case ExtraType.BYE:
          score.extras.byes += extra.runs;
          break;
        case ExtraType.LEG_BYE:
          score.extras.legByes += extra.runs;
          break;
        case ExtraType.PENALTY:
          score.extras.penalties += extra.runs;
          break;
      }
    }
    score.extras.total = score.extras.wides + score.extras.noBalls +
      score.extras.byes + score.extras.legByes + score.extras.penalties;
  }

  private updateBatterStats(runEvent: RunEvent): void {
    // Striker gets batting runs
    this.striker.runs += runEvent.battingRuns;
    this.striker.balls += 1; // Legal delivery counts as ball faced

    if (runEvent.battingRuns === 4) this.striker.fours++;
    if (runEvent.battingRuns === 6) this.striker.sixes++;

    this.striker.strikeRate = this.striker.balls > 0
      ? (this.striker.runs / this.striker.balls) * 100
      : 0;

    // Non-striker stats unchanged for this ball (except strike rotation)
  }

  private updateBowlerStats(runEvent: RunEvent): void {
    this.currentBowler.balls += 1;
    this.currentBowler.overs = this.calculateOvers(this.currentBowler.balls);
    this.currentBowler.runs += runEvent.totalRuns; // All runs charged to bowler

    for (const extra of runEvent.extras) {
      if (extra.type === ExtraType.WIDE) this.currentBowler.wides++;
      if (extra.type === ExtraType.NO_BALL) this.currentBowler.noBalls++;
    }

    // Track current over runs for maiden calculation
    this.currentBowler.currentOverRuns.push(runEvent.totalRuns);
    this.currentBowler.isCurrentOverMaiden = this.currentBowler.currentOverRuns.every(r => r === 0);

    // Economy
    this.currentBowler.economy = this.currentBowler.overs > 0
      ? this.currentBowler.runs / this.currentBowler.overs
      : 0;
  }

  private updatePartnership(runEvent: RunEvent): void {
    this.currentPartnership.runs += runEvent.totalRuns;
    this.currentPartnership.balls += 1;
  }

  private handleStrikeRotation(runEvent: RunEvent): void {
    if (runEvent.strikeRotated) {
      // Swap striker and non-striker
      [this.striker, this.nonStriker] = [this.nonStriker, this.striker];
      // Update partnership batters order
      [this.currentPartnership.batter1Id, this.currentPartnership.batter2Id] =
        [this.currentPartnership.batter2Id, this.currentPartnership.batter1Id];
    }
  }

  private handleWickets(runEvent: RunEvent): void {
    for (const wicket of runEvent.wickets) {
      // Record fall of wicket
      const fow: FallOfWicket = {
        wicketNumber: this.currentInnings.score.wickets + 1,
        runsAtFall: this.currentInnings.score.runs,
        oversAtFall: this.currentInnings.score.overs,
        outPlayerId: wicket.outPlayerId,
        bowlerId: wicket.bowlerId,
        partnershipRuns: this.currentPartnership.runs,
        partnershipBalls: this.currentPartnership.balls,
      };
      this.currentInnings.fallOfWickets.push(fow);

      // Finalize current partnership
      this.currentPartnership.isCurrent = false;
      this.currentPartnership.endOver = Math.floor(this.currentInnings.score.overs);
      this.currentPartnership.endBall = this.currentInnings.score.balls % 6 || 6;
      this.currentInnings.partnerships.push(this.currentPartnership);

      // Update batter dismissal
      if (wicket.outPlayerId === this.striker.batterId) {
        this.striker.dismissal = wicket;
        this.striker.isNotOut = false;
        // New batter comes to strike
        if (wicket.newBatterId) {
          this.striker = this.createBatterStats(wicket.newBatterId);
        }
      } else if (wicket.outPlayerId === this.nonStriker.batterId) {
        this.nonStriker.dismissal = wicket;
        this.nonStriker.isNotOut = false;
        // New batter comes to non-striker end
        if (wicket.newBatterId) {
          this.nonStriker = this.createBatterStats(wicket.newBatterId);
        }
      }

      // Update bowler wickets if credited
      if (wicket.isCreditedToBowler && wicket.bowlerId) {
        this.currentBowler.wickets++;
      }

      // Update score wickets
      this.currentInnings.score.wickets++;

      // Start new partnership with remaining batter and new batter
      const remainingBatter = wicket.outPlayerId === this.striker.batterId
        ? this.nonStriker.batterId
        : this.striker.batterId;
      const newBatter = wicket.newBatterId || '';

      if (newBatter) {
        this.currentPartnership = this.createPartnership(remainingBatter, newBatter);
      }

      // Check if innings ended (all out)
      if (this.currentInnings.score.wickets >= 10) {
        this.endInnings();
      }
    }
  }

  private checkOverCompletion(): void {
    // Check by counting legal balls in current over
    const currentOverDeliveries = this.currentInnings.deliveries
      .filter(d => d.overNumber === this.currentInnings.deliveries[this.currentInnings.deliveries.length - 1]?.overNumber);

    const legalBalls = currentOverDeliveries.filter(d => d.isLegalDelivery).length;

    if (legalBalls >= 6) {
      // Over completed - swap strike
      [this.striker, this.nonStriker] = [this.nonStriker, this.striker];
      [this.currentPartnership.batter1Id, this.currentPartnership.batter2Id] =
        [this.currentPartnership.batter2Id, this.currentPartnership.batter1Id];

      // Check if bowler's over is complete and update maiden
      if (this.currentBowler.isCurrentOverMaiden) {
        this.currentBowler.maidens++;
      }
      this.currentBowler.currentOverRuns = [];
      this.currentBowler.isCurrentOverMaiden = true;
    }
  }

  private createDelivery(runEvent: RunEvent, isLegalDelivery: boolean): Delivery {
    const overNumber = this.calculateOverNumber();
    const ballNumber = this.calculateBallNumber(isLegalDelivery);

    return {
      deliveryId: `del-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` as UUID,
      inningsNumber: this.currentInnings.inningsNumber,
      overNumber,
      ballNumber,
      bowlerId: this.currentBowler.bowlerId,
      strikerId: this.striker.batterId,
      nonStrikerId: this.nonStriker.batterId,
      runs: runEvent,
      isLegalDelivery,
      timestamp: Date.now(),
      sequenceNumber: this.eventSequence,
      eventId: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` as UUID,
    };
  }

  private calculateOverNumber(): number {
    // Count completed overs
    let legalBalls = 0;
    for (const delivery of this.currentInnings.deliveries) {
      if (delivery.isLegalDelivery) legalBalls++;
    }
    return Math.floor(legalBalls / 6);
  }

  private calculateBallNumber(isLegalDelivery: boolean): number {
    // Ball number within over (1-6 for legal, >6 for extras in same over)
    const currentOver = this.calculateOverNumber();
    let ballInOver = 0;
    for (const delivery of this.currentInnings.deliveries) {
      if (delivery.overNumber === currentOver) {
        if (delivery.isLegalDelivery) ballInOver++;
        else if (!isLegalDelivery) ballInOver++; // Extra ball in same over
      }
    }
    return ballInOver + (isLegalDelivery ? 1 : 0);
  }

  private calculateOvers(balls: number): number {
    const completedOvers = Math.floor(balls / 6);
    const remainingBalls = balls % 6;
    return completedOvers + (remainingBalls / 10); // e.g., 19.4 overs
  }

  private createMatchEvent(delivery: Delivery, runEvent: RunEvent): MatchEvent {
    const eventType = runEvent.isWicket ? EventType.WICKET_FALLEN : EventType.BALL_BOWLED;

    return {
      eventId: delivery.eventId,
      matchId: this.match.matchId,
      sequenceNumber: delivery.sequenceNumber,
      eventType,
      timestamp: delivery.timestamp,
      previousStateHash: '', // Would compute hash of previous state
      payload: {
        delivery,
        updatedScore: { ...this.currentInnings.score },
        updatedPartnership: { ...this.currentPartnership },
        updatedBowlerStats: { ...this.currentBowler },
      },
      syncStatus: SyncStatus.PENDING,
      deviceId: this.deviceId,
      retryCount: 0,
    };
  }

  // -------------------------------------------------------------------------
  // Innings Management
  // -------------------------------------------------------------------------

  endInnings(): void {
    this.currentInnings.isCompleted = true;
    this.currentInnings.endTime = Date.now();

    // Finalize current partnership
    if (this.currentPartnership.isCurrent) {
      this.currentPartnership.isCurrent = false;
      this.currentPartnership.endOver = Math.floor(this.currentInnings.score.overs);
      this.currentPartnership.endBall = this.currentInnings.score.balls % 6 || 6;
      this.currentInnings.partnerships.push(this.currentPartnership);
    }

    // Finalize bowler maiden
    if (this.currentBowler.isCurrentOverMaiden && this.currentBowler.currentOverRuns.length > 0) {
      this.currentBowler.maidens++;
    }
  }

  startNextInnings(battingTeamId: UUID, bowlingTeamId: UUID, target?: number): Innings {
    const inningsNumber = (this.currentInnings.inningsNumber + 1) as 1 | 2 | 3 | 4;

    const newInnings: Innings = {
      inningsNumber,
      battingTeamId,
      bowlingTeamId,
      overs: this.match.overs,
      target,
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

    this.match.innings.push(newInnings);
    this.currentInnings = newInnings;
    this.match.currentInningsIndex = inningsNumber - 1;

    // Reset striker/non-striker
    const openers = this.getOpeners(battingTeamId);
    this.striker = this.createBatterStats(openers[0]);
    this.nonStriker = this.createBatterStats(openers[1]);

    // Reset bowler
    const firstBowler = this.getFirstBowler(bowlingTeamId);
    this.currentBowler = this.createBowlerStats(firstBowler);

    // Reset partnership
    this.currentPartnership = this.createPartnership(openers[0], openers[1]);

    return newInnings;
  }

  // -------------------------------------------------------------------------
  // Player Changes
  // -------------------------------------------------------------------------

  changeStriker(newStrikerId: UUID): void {
    this.striker = this.createBatterStats(newStrikerId);
    // Update partnership
    this.currentPartnership = this.createPartnership(
      this.striker.batterId,
      this.nonStriker.batterId
    );
  }

  changeNonStriker(newNonStrikerId: UUID): void {
    this.nonStriker = this.createBatterStats(newNonStrikerId);
    this.currentPartnership = this.createPartnership(
      this.striker.batterId,
      this.nonStriker.batterId
    );
  }

  changeBowler(newBowlerId: UUID): void {
    // Finalize previous bowler's over if needed
    if (this.currentBowler.isCurrentOverMaiden && this.currentBowler.currentOverRuns.length > 0) {
      this.currentBowler.maidens++;
    }

    this.currentBowler = this.createBowlerStats(newBowlerId);
  }

  swapStrike(): void {
    [this.striker, this.nonStriker] = [this.nonStriker, this.striker];
    [this.currentPartnership.batter1Id, this.currentPartnership.batter2Id] =
      [this.currentPartnership.batter2Id, this.currentPartnership.batter1Id];
  }

  // -------------------------------------------------------------------------
  // Undo / Edit
  // -------------------------------------------------------------------------

  undoLastBall(): { event: MatchEvent; reverted: boolean } | null {
    if (this.currentInnings.deliveries.length === 0) return null;

    const lastDelivery = this.currentInnings.deliveries.pop()!;
    // Note: Full state reconstruction would require replaying all events
    // This is a simplified version - in production, rebuild from event log

    return {
      event: {
        eventId: `undo-${Date.now()}` as UUID,
        matchId: this.match.matchId,
        sequenceNumber: this.eventSequence++,
        eventType: EventType.UNDO,
        timestamp: Date.now(),
        previousStateHash: '',
        payload: {
          undoneEventId: lastDelivery.eventId,
          undoneEventType: EventType.BALL_BOWLED,
          restoredState: null,
        },
        syncStatus: SyncStatus.PENDING,
        deviceId: this.deviceId,
        retryCount: 0,
      },
      reverted: true,
    };
  }

  // -------------------------------------------------------------------------
  // Getters
  // -------------------------------------------------------------------------

  getMatch(): Match {
    return this.match;
  }

  getCurrentInnings(): Innings {
    return this.currentInnings;
  }

  getStriker(): BatterInningsStats {
    return { ...this.striker };
  }

  getNonStriker(): BatterInningsStats {
    return { ...this.nonStriker };
  }

  getCurrentBowler(): BowlerSpellStats {
    return { ...this.currentBowler };
  }

  getCurrentPartnership(): Partnership {
    return { ...this.currentPartnership };
  }

  getCurrentOverSummary(): Delivery[] {
    const currentOver = this.calculateOverNumber();
    return this.currentInnings.deliveries.filter(d => d.overNumber === currentOver);
  }

  getRequiredRunRate(): number {
    const target = this.currentInnings.target;
    if (!target) return 0;
    const runsNeeded = target - this.currentInnings.score.runs;
    const oversRemaining = this.currentInnings.overs - this.currentInnings.score.overs;
    if (oversRemaining <= 0) return runsNeeded > 0 ? 999 : 0;
    return runsNeeded / oversRemaining;
  }

  getProjectedScore(): number {
    const rr = this.currentInnings.score.runRate;
    return Math.round(rr * this.currentInnings.overs);
  }

  // -------------------------------------------------------------------------
  // Powerplay
  // -------------------------------------------------------------------------

  getCurrentPowerplayPhase(): PowerplayPhase | null {
    const overs = this.currentInnings.score.overs;
    const config = this.match.powerplayOvers;
    if (!config) return null;

    const allPhases = [...config.mandatory, ...config.batting, ...config.bowling];
    return allPhases.find(p => overs >= p.startOver - 1 && overs < p.endOver) || null;
  }

  getPowerplayFieldersAllowed(): number {
    const phase = this.getCurrentPowerplayPhase();
    return phase?.maxFieldersOutside ?? 5; // Default after powerplay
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
  const match: Match = {
    id: matchId,
    matchId,
    matchName: '',
    tournamentId,
    seasonId,
    teamAId,
    teamBId,
    matchDate: now,
    startTime: '',
    groundId: groundId || '' as UUID,
    overs,
    format,
    powerplayOvers: powerplayConfig,
    officials,
    toss: undefined,
    playingXI: { teamA: [], teamB: [] },
    innings: [{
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
    }],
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

  return match;
}

// ---------------------------------------------------------------------------
// Scorecard Generation
// ---------------------------------------------------------------------------

export function generateScorecard(_match: Match): {
  teamA: { batters: any[]; bowlers: any[]; score: InningsScore; fow: FallOfWicket[] };
  teamB: { batters: any[]; bowlers: any[]; score: InningsScore; fow: FallOfWicket[] };
} {
  // This would build full scorecard from match data
  // Simplified for now
  return { teamA: { batters: [], bowlers: [], score: { runs: 0, wickets: 0, overs: 0, balls: 0, extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalties: 0, total: 0 }, runRate: 0 }, fow: [] },
    teamB: { batters: [], bowlers: [], score: { runs: 0, wickets: 0, overs: 0, balls: 0, extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalties: 0, total: 0 }, runRate: 0 }, fow: [] } };
}