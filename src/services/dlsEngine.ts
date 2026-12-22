// ============================================================================
// BALLA RONGDHONU ELEVEN - DLS (DUCKWORTH-LEWIS-STERN) ENGINE
// ============================================================================

import type { UUID, Match, DLSRecord } from '../types';

// ---------------------------------------------------------------------------
// DLS Resource Tables (Standard Edition Approximation)
// ---------------------------------------------------------------------------
// NOTE: Official DLS uses proprietary resource tables licensed by ICC.
// This implementation uses the publicly available Standard Edition approximation
// based on the Duckworth-Lewis method (pre-2014). For official matches,
// a licensed Professional Edition implementation is required.
//
// The resource percentages below represent the percentage of scoring resources
// remaining for a given combination of overs left and wickets lost.
// These are approximations based on published Standard Edition tables.

interface DLSResourceEntry {
  oversLeft: number;
  wicketsLost: number;
  resourcePercentage: number;
}

// Standard Edition Resource Table (approximate)
// Rows: Overs left (0-50), Columns: Wickets lost (0-9)
// Values: Percentage of resources remaining
const STANDARD_RESOURCE_TABLE: number[][] = [
  // Wkts: 0    1    2    3    4    5    6    7    8    9
  [100.0, 92.4, 83.8, 73.8, 62.4, 49.5, 36.2, 22.8, 11.9, 4.7],  // 50 overs
  [99.1, 91.6, 83.1, 73.2, 61.9, 49.1, 35.9, 22.6, 11.8, 4.7],  // 49
  [98.1, 90.7, 82.3, 72.5, 61.4, 48.7, 35.6, 22.4, 11.7, 4.6],  // 48
  [97.1, 89.8, 81.5, 71.8, 60.8, 48.2, 35.3, 22.2, 11.6, 4.6],  // 47
  [96.1, 88.9, 80.7, 71.1, 60.2, 47.8, 34.9, 22.0, 11.5, 4.6],  // 46
  [95.1, 87.9, 79.8, 70.3, 59.6, 47.3, 34.6, 21.8, 11.4, 4.5],  // 45
  [94.0, 86.9, 78.9, 69.5, 58.9, 46.8, 34.2, 21.5, 11.3, 4.5],  // 44
  [92.9, 85.9, 77.9, 68.7, 58.2, 46.3, 33.8, 21.3, 11.2, 4.5],  // 43
  [91.8, 84.9, 76.9, 67.8, 57.5, 45.7, 33.4, 21.0, 11.1, 4.4],  // 42
  [90.6, 83.8, 75.9, 66.9, 56.7, 45.1, 33.0, 20.7, 10.9, 4.4],  // 41
  [89.4, 82.7, 74.9, 65.9, 55.9, 44.5, 32.6, 20.4, 10.8, 4.3],  // 40
  [88.1, 81.5, 73.8, 64.9, 55.1, 43.9, 32.1, 20.1, 10.7, 4.3],  // 39
  [86.8, 80.3, 72.7, 63.9, 54.3, 43.2, 31.6, 19.8, 10.5, 4.2],  // 38
  [85.5, 79.1, 71.5, 62.8, 53.4, 42.5, 31.1, 19.5, 10.4, 4.2],  // 37
  [84.1, 77.8, 70.3, 61.7, 52.5, 41.8, 30.6, 19.1, 10.2, 4.1],  // 36
  [82.7, 76.5, 69.1, 60.6, 51.5, 41.1, 30.0, 18.8, 10.1, 4.0],  // 35
  [81.2, 75.1, 67.8, 59.4, 50.5, 40.3, 29.4, 18.4, 9.9,  3.9],  // 34
  [79.7, 73.7, 66.5, 58.2, 49.5, 39.5, 28.8, 18.1, 9.7,  3.8],  // 33
  [78.1, 72.2, 65.1, 56.9, 48.4, 38.7, 28.2, 17.7, 9.5,  3.7],  // 32
  [76.5, 70.7, 63.7, 55.6, 47.3, 37.9, 27.5, 17.3, 9.3,  3.6],  // 31
  [74.8, 69.1, 62.2, 54.3, 46.2, 37.0, 26.8, 16.9, 9.1,  3.5],  // 30
  [73.1, 67.5, 60.7, 52.9, 45.0, 36.1, 26.1, 16.5, 8.9,  3.4],  // 29
  [71.3, 65.8, 59.1, 51.5, 43.8, 35.2, 25.3, 16.0, 8.7,  3.3],  // 28
  [69.5, 64.1, 57.5, 50.0, 42.6, 34.2, 24.6, 15.5, 8.4,  3.2],  // 27
  [67.6, 62.3, 55.8, 48.5, 41.3, 33.2, 23.8, 15.1, 8.2,  3.1],  // 26
  [65.7, 60.4, 54.1, 47.0, 39.9, 32.2, 23.0, 14.6, 7.9,  3.0],  // 25
  [63.7, 58.5, 52.3, 45.4, 38.5, 31.1, 22.2, 14.1, 7.7,  2.9],  // 24
  [61.7, 56.5, 50.5, 43.8, 37.1, 30.0, 21.3, 13.6, 7.4,  2.8],  // 23
  [59.6, 54.4, 48.6, 42.2, 35.6, 28.9, 20.5, 13.1, 7.1,  2.7],  // 22
  [57.5, 52.3, 46.7, 40.5, 34.1, 27.7, 19.6, 12.5, 6.8,  2.6],  // 21
  [55.3, 50.1, 44.7, 38.7, 32.6, 26.5, 18.7, 12.0, 6.5,  2.5],  // 20
  [53.0, 47.8, 42.7, 36.9, 31.0, 25.2, 17.8, 11.4, 6.2,  2.4],  // 19
  [50.7, 45.5, 40.6, 35.1, 29.4, 23.9, 16.9, 10.8, 5.9,  2.3],  // 18
  [48.3, 43.1, 38.5, 33.2, 27.8, 22.6, 15.9, 10.2, 5.5,  2.2],  // 17
  [45.8, 40.7, 36.3, 31.3, 26.1, 21.2, 14.9, 9.6,  5.2,  2.1],  // 16
  [43.3, 38.2, 34.0, 29.3, 24.4, 19.8, 13.9, 8.9,  4.9,  2.0],  // 15
  [40.7, 35.7, 31.7, 27.3, 22.7, 18.4, 12.9, 8.2,  4.5,  1.9],  // 14
  [38.1, 33.1, 29.3, 25.3, 20.9, 16.9, 11.8, 7.6,  4.2,  1.7],  // 13
  [35.4, 30.5, 26.9, 23.2, 19.1, 15.4, 10.7, 6.9,  3.8,  1.6],  // 12
  [32.6, 27.8, 24.4, 21.1, 17.3, 13.9, 9.6,  6.2,  3.5,  1.4],  // 11
  [29.8, 25.1, 21.9, 18.9, 15.5, 12.4, 8.5,  5.5,  3.1,  1.3],  // 10
  [26.9, 22.4, 19.4, 16.7, 13.7, 10.9, 7.4,  4.8,  2.7,  1.1],  // 9
  [24.0, 19.6, 16.9, 14.5, 11.8, 9.4,  6.4,  4.1,  2.3,  1.0],  // 8
  [21.0, 16.8, 14.4, 12.3, 10.0, 7.9,  5.3,  3.4,  1.9,  0.8],  // 7
  [18.0, 14.0, 11.9, 10.1, 8.1,  6.4,  4.3,  2.7,  1.5,  0.7],  // 6
  [15.0, 11.2, 9.4,  8.0,  6.3,  4.9,  3.3,  2.1,  1.1,  0.5],  // 5
  [11.9, 8.4,  6.9,  5.8,  4.5,  3.4,  2.3,  1.4,  0.7,  0.4],  // 4
  [8.8,  5.6,  4.4,  3.6,  2.7,  2.0,  1.3,  0.8,  0.4,  0.2],  // 3
  [5.6,  2.8,  2.1,  1.7,  1.2,  0.9,  0.6,  0.3,  0.1,  0.1],  // 2
  [2.4,  0.8,  0.5,  0.4,  0.2,  0.1,  0.1,  0.0,  0.0,  0.0],  // 1
  [0.0,  0.0,  0.0,  0.0,  0.0,  0.0,  0.0,  0.0,  0.0,  0.0],  // 0
];

// ---------------------------------------------------------------------------
// DLS Calculation Types
// ---------------------------------------------------------------------------

export interface DLSInputs {
  originalOvers: number;
  oversUsed: number;
  oversRemaining: number;
  wicketsLost: number;
  originalTarget?: number; // For 2nd innings
  runsScored?: number; // For par score calculation
}

export interface DLSResult {
  resourcePercentageUsed: number;
  resourcePercentageRemaining: number;
  revisedTarget?: number;
  parScore?: number;
  oversLost: number;
  revisedOvers: number;
  method: 'standard' | 'professional';
  warning?: string;
}

export interface InterruptionScenario {
  interruptionNumber: number;
  inningsNumber: number;
  oversAtInterruption: number;
  wicketsAtInterruption: number;
  oversLost: number;
  timeLostMinutes?: number;
}

// ---------------------------------------------------------------------------
// DLS Engine Class
// ---------------------------------------------------------------------------

export class DLSEngine {
  private resourceTable: number[][];
  private method: 'standard' | 'professional';

  constructor(method: 'standard' | 'professional' = 'standard') {
    this.method = method;
    this.resourceTable = STANDARD_RESOURCE_TABLE;

    if (method === 'professional') {
      console.warn(
        'Professional Edition DLS requires licensed ICC resource tables. ' +
        'Using Standard Edition approximation. Results may differ from official calculations.'
      );
    }
  }

  // -------------------------------------------------------------------------
  // Core Resource Calculation
  // -------------------------------------------------------------------------

  /**
   * Get resource percentage remaining for given overs left and wickets lost
   */
  getResourcePercentage(oversLeft: number, wicketsLost: number): number {
    // Clamp values to table bounds
    const oversIdx = Math.max(0, Math.min(50, Math.round(oversLeft)));
    const wktsIdx = Math.max(0, Math.min(9, wicketsLost));

    return this.resourceTable[50 - oversIdx][wktsIdx];
  }

  /**
   * Get resource percentage used (100 - remaining)
   */
  getResourcePercentageUsed(oversUsed: number, wicketsLost: number): number {
    const oversLeft = 50 - oversUsed; // Assuming 50-over reference
    const remaining = this.getResourcePercentage(oversLeft, wicketsLost);
    return 100 - remaining;
  }

  /**
   * Calculate resources for a specific match length (not always 50 overs)
   */
  getResourcePercentageForMatch(
    oversInMatch: number,
    oversUsed: number,
    wicketsLost: number
  ): number {
    const oversLeft = oversInMatch - oversUsed;
    return this.getResourcePercentage(oversLeft, wicketsLost);
  }

  // -------------------------------------------------------------------------
  // Single Interruption Calculation
  // -------------------------------------------------------------------------

  /**
   * Calculate revised target after a single interruption in 2nd innings
   * Uses Standard Edition formula: Target = Team1Score * (R2/R1) + 1
   * Where R1 = resources available to Team 1, R2 = resources available to Team 2
   */
  calculateRevisedTarget(inputs: DLSInputs): DLSResult {
    const {
      originalOvers,
      oversUsed,
      oversRemaining,
      wicketsLost,
      originalTarget,
      runsScored,
    } = inputs;

    const oversLost = originalOvers - (oversUsed + oversRemaining);
    const revisedOvers = originalOvers - oversLost;

    // Resources available to Team 1 (batting first)
    // In standard edition, Team 1 always has full resources (100%) unless their innings was also interrupted
    const R1 = 100.0; // Team 1 resources (full allocation)

    // Resources available to Team 2 at start of innings
    const R2_start = this.getResourcePercentageForMatch(originalOvers, 0, 0);

    // Resources remaining for Team 2 at interruption
    const R2_remaining = this.getResourcePercentageForMatch(originalOvers, oversUsed, wicketsLost);

    // Resources lost due to interruption
    const R2_lost = R2_start - R2_remaining;

    // Resources available to Team 2 after interruption
    const R2_available = R2_start - R2_lost;

    // Standard Edition formula
    let revisedTarget: number | undefined;
    let parScore: number | undefined;

    if (originalTarget !== undefined) {
      // Team 2 chasing - calculate revised target
      if (R2_available >= R1) {
        // More resources available - unusual but possible with extra overs
        revisedTarget = originalTarget;
      } else {
        revisedTarget = Math.floor(originalTarget * (R2_available / R1)) + 1;
      }
    }

    if (runsScored !== undefined) {
      // Calculate par score (score needed to be level at this point)
      if (R2_available > 0) {
        parScore = Math.floor(runsScored * (R1 / R2_available));
      } else {
        parScore = runsScored;
      }
    }

    const resourcePercentageUsed = this.getResourcePercentageUsed(oversUsed, wicketsLost);
    const resourcePercentageRemaining = this.getResourcePercentageForMatch(originalOvers, oversUsed, wicketsLost);

    return {
      resourcePercentageUsed,
      resourcePercentageRemaining,
      revisedTarget,
      parScore,
      oversLost,
      revisedOvers,
      method: this.method,
      warning: this.method === 'standard'
        ? 'Using Standard Edition approximation. Official matches require Professional Edition.'
        : undefined,
    };
  }

  // -------------------------------------------------------------------------
  // Multiple Interruption Calculation
  // -------------------------------------------------------------------------

  /**
   * Calculate revised target with multiple interruptions
   * Each interruption reduces resources further
   */
  calculateMultipleInterruptions(
    originalOvers: number,
    originalTarget: number,
    interruptions: InterruptionScenario[]
  ): DLSResult {
    let R2_available = this.getResourcePercentageForMatch(originalOvers, 0, 0);
    let totalOversLost = 0;
    let currentOversUsed = 0;
    let currentWicketsLost = 0;

    for (const interruption of interruptions) {
      currentOversUsed = interruption.oversAtInterruption;
      currentWicketsLost = interruption.wicketsAtInterruption;

      // Resources remaining before this interruption
      const R2_before = this.getResourcePercentageForMatch(
        originalOvers,
        currentOversUsed,
        currentWicketsLost
      );

      // Resources remaining after overs lost
      const oversAfterLoss = currentOversUsed + interruption.oversLost;
      const R2_after = this.getResourcePercentageForMatch(
        originalOvers,
        oversAfterLoss,
        currentWicketsLost
      );

      // Resources lost in this interruption
      const R2_lost = R2_before - R2_after;
      R2_available -= R2_lost;
      totalOversLost += interruption.oversLost;
    }

    const revisedOvers = originalOvers - totalOversLost;
    const revisedTarget = Math.floor(originalTarget * (R2_available / 100)) + 1;

    return {
      resourcePercentageUsed: 100 - R2_available,
      resourcePercentageRemaining: R2_available,
      revisedTarget,
      oversLost: totalOversLost,
      revisedOvers,
      method: this.method,
    };
  }

  // -------------------------------------------------------------------------
  // First Innings Interruption (Team 1 batting)
  // -------------------------------------------------------------------------

  /**
   * Calculate revised target when Team 1's innings is interrupted
   * This uses the "par score" method for the team batting first
   */
  calculateFirstInningsRevision(
    originalOvers: number,
    oversUsed: number,
    wicketsLost: number,
    runsScored: number,
    revisedOvers: number
  ): DLSResult {
    // Team 1's resources used so far
    const R1_used = this.getResourcePercentageForMatch(originalOvers, oversUsed, wicketsLost);

    // Team 1's total resources available after revision
    const R1_total = this.getResourcePercentageForMatch(revisedOvers, 0, 0);

    // Projected score = runs scored * (total resources / resources used)
    const projectedScore = Math.floor(runsScored * (R1_total / R1_used));

    // Team 2 gets full resources for revised overs
    // const R2_available = this.getResourcePercentageForMatch(revisedOvers, 0, 0);
    // R2_available is same as R1_total

    // Revised target for Team 2
    const revisedTarget = projectedScore + 1;

    return {
      resourcePercentageUsed: R1_used,
      resourcePercentageRemaining: R1_total - R1_used,
      revisedTarget,
      parScore: projectedScore,
      oversLost: originalOvers - revisedOvers,
      revisedOvers,
      method: this.method,
    };
  }

  // -------------------------------------------------------------------------
  // Match State Integration
  // -------------------------------------------------------------------------

  /**
   * Apply DLS to a match based on current state
   */
  applyToMatch(match: Match, interruption: InterruptionScenario): DLSRecord {
    const currentInnings = match.innings[match.currentInningsIndex];
    const isFirstInnings = currentInnings.inningsNumber === 1;

    let dlsResult: DLSResult;

    if (isFirstInnings) {
      // First innings interruption - project score
      dlsResult = this.calculateFirstInningsRevision(
        match.overs,
        interruption.oversAtInterruption,
        interruption.wicketsAtInterruption,
        currentInnings.score.runs,
        match.overs - interruption.oversLost
      );
    } else {
      // Second innings interruption - calculate revised target
      const target = currentInnings.target || 0;
      dlsResult = this.calculateRevisedTarget({
        originalOvers: match.overs,
        oversUsed: interruption.oversAtInterruption,
        oversRemaining: match.overs - interruption.oversAtInterruption - interruption.oversLost,
        wicketsLost: interruption.wicketsAtInterruption,
        originalTarget: target,
        runsScored: currentInnings.score.runs,
      });
    }

    const record: DLSRecord = {
      recordId: `dls-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` as UUID,
      interruptionNumber: interruption.interruptionNumber,
      inningsNumber: currentInnings.inningsNumber,
      interruptionStartTime: Date.now() - (interruption.timeLostMinutes || 0) * 60000,
      interruptionEndTime: Date.now(),
      oversAtInterruption: interruption.oversAtInterruption,
      wicketsAtInterruption: interruption.wicketsAtInterruption,
      oversLost: interruption.oversLost,
      originalOvers: match.overs,
      revisedOvers: dlsResult.revisedOvers,
      originalTarget: currentInnings.target,
      revisedTarget: dlsResult.revisedTarget,
      parScore: dlsResult.parScore,
      resourcePercentageUsed: dlsResult.resourcePercentageUsed,
      resourcePercentageRemaining: dlsResult.resourcePercentageRemaining,
      method: dlsResult.method,
      appliedAt: Date.now(),
      appliedBy: '' as UUID, // Would be set by caller
      confirmedByAdmin: false,
    };

    return record;
  }

  // -------------------------------------------------------------------------
  // Utility Methods
  // -------------------------------------------------------------------------

  /**
   * Get par score at any point in 2nd innings
   */
  getParScore(
    target: number,
    oversUsed: number,
    wicketsLost: number,
    originalOvers: number
  ): number {
    const R1 = 100.0;
    const R2_available = this.getResourcePercentageForMatch(originalOvers, oversUsed, wicketsLost);
    return Math.floor(target * (R2_available / R1));
  }

  /**
   * Check if DLS should be applied
   */
  shouldApplyDLS(
    match: Match,
    oversLost: number,
    minimumOvers: number = 5
  ): boolean {
    // const currentInnings = match.innings[match.currentInningsIndex];
    // const _oversRemaining = match.overs - currentInnings.score.overs;

    // DLS applies if overs are lost and revised overs >= minimum
    return oversLost > 0 && (match.overs - oversLost) >= minimumOvers;
  }

  /**
   * Get required run rate after DLS
   */
  getRequiredRunRateAfterDLS(
    revisedTarget: number,
    runsScored: number,
    oversRemaining: number
  ): number {
    const runsNeeded = revisedTarget - runsScored;
    if (oversRemaining <= 0) return runsNeeded > 0 ? 999 : 0;
    return runsNeeded / oversRemaining;
  }

  /**
   * Format DLS information for display
   */
  formatDLSInfo(record: DLSRecord): string {
    const parts: string[] = [];

    if (record.revisedTarget !== undefined) {
      parts.push(`Revised Target: ${record.revisedTarget}`);
    }
    if (record.parScore !== undefined) {
      parts.push(`Par Score: ${record.parScore}`);
    }
    parts.push(`Overs: ${record.revisedOvers} (lost ${record.oversLost})`);
    parts.push(`Resources: ${record.resourcePercentageRemaining.toFixed(1)}% remaining`);

    return parts.join(' | ');
  }
}

// ---------------------------------------------------------------------------
// Factory & Singleton
// ---------------------------------------------------------------------------

let dlsEngineInstance: DLSEngine | null = null;

export function getDLSEngine(method: 'standard' | 'professional' = 'standard'): DLSEngine {
  if (!dlsEngineInstance || dlsEngineInstance['method'] !== method) {
    dlsEngineInstance = new DLSEngine(method);
  }
  return dlsEngineInstance;
}

export function createDLSRecord(
  match: Match,
  interruptionNumber: number,
  oversAtInterruption: number,
  wicketsAtInterruption: number,
  oversLost: number,
  appliedBy: UUID
): DLSRecord {
  const engine = getDLSEngine();
  const record = engine.applyToMatch(match, {
    interruptionNumber,
    inningsNumber: match.currentInningsIndex + 1,
    oversAtInterruption,
    wicketsAtInterruption,
    oversLost,
  });
  record.appliedBy = appliedBy;
  return record;
}

// ---------------------------------------------------------------------------
// Export Resource Table for Reference
// ---------------------------------------------------------------------------

export { STANDARD_RESOURCE_TABLE };
export type { DLSResourceEntry };