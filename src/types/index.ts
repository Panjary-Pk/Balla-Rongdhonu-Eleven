// ============================================================================
// BALLA RONGDHONU ELEVEN - CORE TYPES
// ============================================================================

// ---------------------------------------------------------------------------
// Base Types
// ---------------------------------------------------------------------------

export type UUID = string & { readonly __brand: unique symbol };
export type Timestamp = number; // Unix milliseconds

export function generateId(): UUID {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}` as UUID;
}

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export enum UserRole {
  ADMIN = 'admin',
  SPECTATOR = 'spectator',
}

export enum PlayerRole {
  BATTER = 'batter',
  BOWLER = 'bowler',
  ALL_ROUNDER = 'all_rounder',
  WICKETKEEPER = 'wicketkeeper',
}

export enum PlayerStatus {
  ACTIVE = 'active',
  INJURED = 'injured',
  UNAVAILABLE = 'unavailable',
  RETIRED = 'retired',
}

export enum BattingStyle {
  RIGHT_HAND = 'right_hand',
  LEFT_HAND = 'left_hand',
}

export enum BowlingStyle {
  RIGHT_ARM_FAST = 'right_arm_fast',
  RIGHT_ARM_MEDIUM = 'right_arm_medium',
  RIGHT_ARM_OFF_SPIN = 'right_arm_off_spin',
  RIGHT_ARM_LEG_SPIN = 'right_arm_leg_spin',
  LEFT_ARM_FAST = 'left_arm_fast',
  LEFT_ARM_MEDIUM = 'left_arm_medium',
  LEFT_ARM_ORTHODOX = 'left_arm_orthodox',
  LEFT_ARM_CHINAMAN = 'left_arm_chinaman',
}

export enum DismissalType {
  BOWLED = 'bowled',
  CAUGHT = 'caught',
  CAUGHT_AND_BOWLED = 'caught_and_bowled',
  LBW = 'lbw',
  RUN_OUT = 'run_out',
  STUMPED = 'stumped',
  HIT_WICKET = 'hit_wicket',
  RETIRED_OUT = 'retired_out',
  RETIRED_HURT = 'retired_hurt',
  OBSTRUCTING_FIELD = 'obstructing_field',
  TIMED_OUT = 'timed_out',
  HIT_BALL_TWICE = 'hit_ball_twice',
}

export enum ExtraType {
  WIDE = 'wide',
  NO_BALL = 'no_ball',
  BYE = 'bye',
  LEG_BYE = 'leg_bye',
  PENALTY = 'penalty',
}

export enum MatchFormat {
  T20 = 't20',
  ODI = 'odi',
  TEST = 'test',
  CUSTOM = 'custom',
}

export enum MatchStatus {
  SCHEDULED = 'scheduled',
  TOSS_COMPLETED = 'toss_completed',
  LIVE = 'live',
  INTERRUPTED = 'interrupted',
  SUSPENDED = 'suspended',
  INNINGS_BREAK = 'innings_break',
  COMPLETED = 'completed',
  ABANDONED = 'abandoned',
  NO_RESULT = 'no_result',
}

export enum TossDecision {
  BAT = 'bat',
  BOWL = 'bowl',
}

export enum TournamentFormat {
  LEAGUE = 'league',
  KNOCKOUT = 'knockout',
  GROUP_KNOCKOUT = 'group_knockout',
  FRIENDLY_SERIES = 'friendly_series',
}

export enum TournamentStatus {
  UPCOMING = 'upcoming',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum GroundPitchType {
  TURF = 'turf',
  MAT = 'mat',
  ARTIFICIAL = 'artificial',
  CONCRETE = 'concrete',
  OTHER = 'other',
}

export enum MatchRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CONVERTED = 'converted',
}

export enum BackupStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum SyncStatus {
  PENDING = 'pending',
  SYNCING = 'syncing',
  SYNCED = 'synced',
  FAILED = 'failed',
  CONFLICT = 'conflict',
}

export enum EventType {
  MATCH_CREATED = 'match_created',
  TOSS_COMPLETED = 'toss_completed',
  INNINGS_STARTED = 'innings_started',
  BALL_BOWLED = 'ball_bowled',
  WICKET_FALLEN = 'wicket_fallen',
  INNINGS_ENDED = 'innings_ended',
  MATCH_ENDED = 'match_ended',
  SUPER_OVER_STARTED = 'super_over_started',
  SUPER_OVER_ENDED = 'super_over_ended',
  DLS_APPLIED = 'dls_applied',
  PLAYER_CHANGED = 'player_changed',
  BOWLER_CHANGED = 'bowler_changed',
  STRIKE_SWAPPED = 'strike_swapped',
  UNDO = 'undo',
  EDIT_BALL = 'edit_ball',
  MATCH_PAUSED = 'match_paused',
  MATCH_RESUMED = 'match_resumed',
  INTERRUPTION_START = 'interruption_start',
  INTERRUPTION_END = 'interruption_end',
}

// ---------------------------------------------------------------------------
// Core Entity Interfaces
// ---------------------------------------------------------------------------

export interface BaseEntity {
  id: UUID;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: UUID;
  updatedBy: UUID;
}

export interface AdminUser extends BaseEntity {
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole.ADMIN;
  lastLoginAt: Timestamp;
  activeDeviceId?: string;
  deviceLeaseExpiresAt?: Timestamp;
}

// ---------------------------------------------------------------------------
// Player Types
// ---------------------------------------------------------------------------

export interface Player extends BaseEntity {
  playerId: UUID; // Immutable unique identifier
  fullName: string;
  photoURL?: string;
  jerseyNumber?: number;
  role: PlayerRole;
  battingStyle: BattingStyle;
  bowlingStyle?: BowlingStyle;
  dateOfBirth?: Timestamp;
  phoneNumber?: string; // Admin only
  status: PlayerStatus;
  currentTeams: UUID[]; // Team IDs
  previousTeams: TeamMembership[];
  matchHistory: UUID[]; // Match IDs
  careerStats: CareerStatistics;
}

export interface TeamMembership {
  teamId: UUID;
  playerId: UUID;
  jerseyNumber: number;
  startDate: Timestamp;
  endDate?: Timestamp;
  isCurrent: boolean;
  transferHistory: TransferRecord[];
}

export interface TransferRecord {
  fromTeamId: UUID;
  toTeamId: UUID;
  date: Timestamp;
  reason?: string;
}

export interface CareerStatistics {
  batting: BattingCareerStats;
  bowling: BowlingCareerStats;
  fielding: FieldingCareerStats;
  awards: AwardStats;
}

export interface BattingCareerStats {
  matches: number;
  innings: number;
  runs: number;
  highestScore: number;
  average: number;
  strikeRate: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  notOuts: number;
  centuries: number;
  halfCenturies: number;
  ducks: number;
}

export interface BowlingCareerStats {
  matches: number;
  overs: number;
  balls: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  bestBowling: string; // e.g., "5/24"
  average: number;
  economy: number;
  strikeRate: number;
  fiveWicketHauls: number;
  tenWicketMatches: number;
}

export interface FieldingCareerStats {
  catches: number;
  runOuts: number;
  stumpings: number;
}

export interface AwardStats {
  playerOfTheMatch: number;
  playerOfTheSeries: number;
  playerOfTheTournament: number;
}

// ---------------------------------------------------------------------------
// Team Types
// ---------------------------------------------------------------------------

export interface Team extends BaseEntity {
  teamId: UUID;
  name: string;
  shortName: string; // 3-4 chars for scoreboard
  logoURL?: string;
  primaryColor: string; // Hex
  secondaryColor?: string;
  description?: string;
  captainId: UUID;
  viceCaptainId?: UUID;
  squad: TeamSquadMember[];
  matchHistory: UUID[];
  tournamentParticipation: UUID[];
  teamStats: TeamStatistics;
  isArchived: boolean;
  archivedAt?: Timestamp;
}

export interface TeamSquadMember {
  playerId: UUID;
  jerseyNumber: number;
  joinedAt: Timestamp;
  isActive: boolean;
  roleInTeam?: PlayerRole;
}

export interface TeamStatistics {
  matchesPlayed: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  winPercentage: number;
  highestScore: TeamScoreRecord;
  lowestScore: TeamScoreRecord;
  biggestWin: TeamWinRecord;
  biggestLoss: TeamLossRecord;
  headToHead: Record<UUID, HeadToHeadRecord>;
}

export interface TeamScoreRecord {
  runs: number;
  wickets: number;
  overs: number;
  opponentId: UUID;
  matchId: UUID;
  date: Timestamp;
}

export interface TeamWinRecord {
  margin: string; // e.g., "8 wickets", "120 runs"
  opponentId: UUID;
  matchId: UUID;
  date: Timestamp;
}

export interface TeamLossRecord {
  margin: string;
  opponentId: UUID;
  matchId: UUID;
  date: Timestamp;
}

export interface HeadToHeadRecord {
  matches: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
}

// ---------------------------------------------------------------------------
// Tournament & Season Types
// ---------------------------------------------------------------------------

export interface Season extends BaseEntity {
  seasonId: UUID;
  name: string; // e.g., "Season 2026"
  year: number;
  startDate: Timestamp;
  endDate: Timestamp;
  tournamentIds: UUID[];
  friendlyMatchIds: UUID[];
  isArchived: boolean;
  archivedAt?: Timestamp;
  stats: SeasonStatistics;
}

export interface SeasonStatistics {
  totalMatches: number;
  totalRuns: number;
  totalWickets: number;
  highestTeamScore: TeamScoreRecord;
  highestIndividualScore: PlayerScoreRecord;
  bestBowlingFigures: PlayerBowlingRecord;
  mostRuns: PlayerSeasonStat;
  mostWickets: PlayerSeasonStat;
  mostSixes: PlayerSeasonStat;
  mostFours: PlayerSeasonStat;
}

export interface PlayerScoreRecord {
  playerId: UUID;
  playerName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  matchId: UUID;
  date: Timestamp;
}

export interface PlayerBowlingRecord {
  playerId: UUID;
  playerName: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  matchId: UUID;
  date: Timestamp;
}

export interface PlayerSeasonStat {
  playerId: UUID;
  playerName: string;
  teamId: UUID;
  value: number;
  matches: number;
}

export interface Tournament extends BaseEntity {
  tournamentId: UUID;
  seasonId: UUID;
  name: string;
  description?: string;
  format: TournamentFormat;
  startDate: Timestamp;
  endDate: Timestamp;
  participatingTeamIds: UUID[];
  matchOvers: number;
  pointsSystem: PointsSystem;
  qualificationRules: QualificationRules;
  status: TournamentStatus;
  groupIds?: UUID[];
  fixtureIds: UUID[];
  winnerTeamId?: UUID;
  runnerUpTeamId?: UUID;
  stats: TournamentStatistics;
}

export interface PointsSystem {
  win: number;
  tie: number;
  noResult: number;
  loss: number;
  bonusWin?: number; // For bonus point wins
  bonusLoss?: number; // For losing within margin
}

export interface QualificationRules {
  teamsPerGroup?: number;
  qualifyFromGroup?: number;
  bestLosers?: number;
  superOverForTie: boolean;
}

export interface TournamentStatistics {
  totalMatches: number;
  completedMatches: number;
  totalRuns: number;
  totalWickets: number;
  highestTeamScore: TeamScoreRecord;
  highestIndividualScore: PlayerScoreRecord;
  bestBowlingFigures: PlayerBowlingRecord;
  mostRuns: PlayerTournamentStat;
  mostWickets: PlayerTournamentStat;
  mostSixes: PlayerTournamentStat;
  mostFours: PlayerTournamentStat;
  mostPlayerOfMatch: PlayerTournamentStat;
}

export interface PlayerTournamentStat {
  playerId: UUID;
  playerName: string;
  teamId: UUID;
  value: number;
  matches: number;
}

export interface Group {
  groupId: UUID;
  tournamentId: UUID;
  name: string; // e.g., "Group A"
  teamIds: UUID[];
  fixtureIds: UUID[];
}

export interface Fixture extends BaseEntity {
  fixtureId: UUID;
  tournamentId?: UUID;
  seasonId: UUID;
  groupId?: UUID;
  round?: string; // e.g., "Round 1", "Quarter Final"
  matchId?: UUID; // Linked after match creation
  teamAId: UUID;
  teamBId: UUID;
  scheduledDate: Timestamp;
  scheduledTime: string; // HH:mm
  groundId: UUID;
  overs: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  result?: FixtureResult;
}

export interface FixtureResult {
  winnerTeamId?: UUID;
  isTie: boolean;
  isNoResult: boolean;
  teamAScore?: InningsScore;
  teamBScore?: InningsScore;
}

export interface PointsTableEntry {
  teamId: UUID;
  teamName: string;
  teamShortName: string;
  teamLogoURL?: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  points: number;
  runsFor: number;
  oversFaced: number;
  runsAgainst: number;
  oversBowled: number;
  netRunRate: number;
  form: ('W' | 'L' | 'T' | 'N')[];
  qualified?: boolean;
}

// ---------------------------------------------------------------------------
// Ground Types
// ---------------------------------------------------------------------------

export interface Ground extends BaseEntity {
  groundId: UUID;
  name: string;
  location: string;
  photoURL?: string;
  pitchType: GroundPitchType;
  boundarySize?: number; // meters
  description?: string;
  previousMatchIds: UUID[];
  groundStats: GroundStatistics;
}

export interface GroundStatistics {
  totalMatches: number;
  avgFirstInningsScore: number;
  avgSecondInningsScore: number;
  highestScore: TeamScoreRecord;
  lowestScore: TeamScoreRecord;
  mostRunsGround: PlayerScoreRecord;
  mostWicketsGround: PlayerBowlingRecord;
}

// ---------------------------------------------------------------------------
// Match Types
// ---------------------------------------------------------------------------

export interface Match extends BaseEntity {
  matchId: UUID;
  matchName: string;
  tournamentId?: UUID;
  seasonId: UUID;
  teamAId: UUID;
  teamBId: UUID;
  matchDate: Timestamp;
  startTime: string;
  groundId: UUID;
  overs: number;
  format: MatchFormat;
  powerplayOvers?: PowerplayConfig;
  officials?: MatchOfficials;
  toss?: TossResult;
  playingXI: PlayingXI;
  innings: Innings[];
  currentInningsIndex: number;
  status: MatchStatus;
  result?: MatchResult;
  playerOfMatchId?: UUID;
  dlsHistory: DLSRecord[];
  superOvers: SuperOver[];
  isSynced: boolean;
  lastSyncedAt?: Timestamp;
  deviceLock?: DeviceLock;
  auditLog: AuditEntry[];
}

export interface PowerplayConfig {
  mandatory: PowerplayPhase[];
  batting: PowerplayPhase[];
  bowling: PowerplayPhase[];
}

export interface PowerplayPhase {
  name: string;
  startOver: number;
  endOver: number;
  maxFieldersOutside: number;
}

export interface MatchOfficials {
  umpire1?: string;
  umpire2?: string;
  thirdUmpire?: string;
  matchReferee?: string;
}

export interface TossResult {
  winnerTeamId: UUID;
  decision: TossDecision;
  timestamp: Timestamp;
}

export interface PlayingXI {
  teamA: PlayingXIEntry[];
  teamB: PlayingXIEntry[];
}

export interface PlayingXIEntry {
  playerId: UUID;
  battingOrder: number; // 1-11
  isCaptain: boolean;
  isViceCaptain: boolean;
  isWicketkeeper: boolean;
  isSubstitute?: boolean;
  substitutedForPlayerId?: UUID;
}

export interface Innings {
  inningsNumber: 1 | 2 | 3 | 4; // 3,4 for super overs
  battingTeamId: UUID;
  bowlingTeamId: UUID;
  overs: number;
  target?: number; // For 2nd innings
  dlsTarget?: number; // DLS revised target
  dlsParScore?: number;
  deliveries: Delivery[];
  score: InningsScore;
  fallOfWickets: FallOfWicket[];
  partnerships: Partnership[];
  startTime: Timestamp;
  endTime?: Timestamp;
  isCompleted: boolean;
  isDeclared: boolean;
  isFollowOn: boolean;
}

export interface InningsScore {
  runs: number;
  wickets: number;
  overs: number; // Decimal overs e.g., 19.4
  balls: number; // Total legal balls
  extras: ExtrasBreakdown;
  runRate: number;
}

export interface ExtrasBreakdown {
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
  penalties: number;
  total: number;
}

export interface Delivery {
  deliveryId: UUID;
  inningsNumber: number;
  overNumber: number;
  ballNumber: number; // 1-6 (legal), >6 for extras
  bowlerId: UUID;
  strikerId: UUID;
  nonStrikerId: UUID;
  runs: RunEvent;
  isLegalDelivery: boolean;
  timestamp: Timestamp;
  sequenceNumber: number;
  eventId: UUID; // Links to matchEvents
}

export interface RunEvent {
  battingRuns: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  extras: ExtraEvent[];
  wickets: WicketEvent[];
  penaltyRuns: number;
  totalRuns: number;
  isBoundary: boolean;
  isWicket: boolean;
  strikeRotated: boolean;
  completedRuns: number; // Actual runs completed for strike rotation
}

export interface ExtraEvent {
  type: ExtraType;
  runs: number; // Runs from this extra (including batting runs on wide/no-ball)
  bowlerRuns: number; // Runs charged to bowler
}

export interface WicketEvent {
  dismissalType: DismissalType;
  outPlayerId: UUID;
  bowlerId?: UUID; // Null for run out, etc.
  fielderIds: UUID[]; // Catchers, run out fielders
  runOutEnd?: 'striker' | 'nonStriker';
  completedRuns: number; // Runs completed before dismissal
  newBatterId?: UUID;
  isCreditedToBowler: boolean;
}

export interface FallOfWicket {
  wicketNumber: number;
  runsAtFall: number;
  oversAtFall: number;
  outPlayerId: UUID;
  bowlerId?: UUID;
  partnershipRuns: number;
  partnershipBalls: number;
}

export interface Partnership {
  batter1Id: UUID;
  batter2Id: UUID;
  runs: number;
  balls: number;
  startOver: number;
  startBall: number;
  endOver?: number;
  endBall?: number;
  isCurrent: boolean;
}

export interface MatchResult {
  resultType: 'team_win' | 'tie' | 'no_result' | 'abandoned';
  winnerTeamId?: UUID;
  winMargin?: WinMargin;
  isSuperOver: boolean;
  superOverResult?: SuperOverResult;
  dlsApplied: boolean;
  dlsMethod?: 'par_score' | 'revised_target';
}

export interface WinMargin {
  type: 'runs' | 'wickets';
  value: number;
}

export interface SuperOver {
  superOverNumber: number;
  battingTeamId: UUID;
  bowlingTeamId: UUID;
  batters: UUID[]; // 2 batters
  bowlerId: UUID;
  deliveries: SuperOverDelivery[];
  score: SuperOverScore;
  result?: SuperOverResult;
}

export interface SuperOverDelivery {
  deliveryId: UUID;
  ballNumber: number;
  runs: RunEvent;
  isLegalDelivery: boolean;
  timestamp: Timestamp;
}

export interface SuperOverScore {
  runs: number;
  wickets: number;
  balls: number;
}

export interface SuperOverResult {
  winnerTeamId: UUID;
  isTie: boolean;
}

export interface DLSRecord {
  recordId: UUID;
  interruptionNumber: number;
  inningsNumber: number;
  interruptionStartTime: Timestamp;
  interruptionEndTime?: Timestamp;
  oversAtInterruption: number;
  wicketsAtInterruption: number;
  oversLost: number;
  originalOvers: number;
  revisedOvers: number;
  originalTarget?: number;
  revisedTarget?: number;
  parScore?: number;
  resourcePercentageUsed: number;
  resourcePercentageRemaining: number;
  method: 'standard' | 'professional'; // Standard vs Professional edition
  appliedAt: Timestamp;
  appliedBy: UUID;
  confirmedByAdmin: boolean;
  confirmedAt?: Timestamp;
}

export interface DeviceLock {
  deviceId: string;
  leaseExpiresAt: Timestamp;
  acquiredAt: Timestamp;
  lastHeartbeat: Timestamp;
}

export interface AuditEntry {
  entryId: UUID;
  timestamp: Timestamp;
  userId: UUID;
  action: string;
  entityType: string;
  entityId: UUID;
  previousValue?: unknown;
  newValue?: unknown;
  description: string;
}

// ---------------------------------------------------------------------------
// Match Event (for offline sync)
// ---------------------------------------------------------------------------

export interface MatchEvent {
  eventId: UUID;
  matchId: UUID;
  sequenceNumber: number;
  eventType: EventType;
  timestamp: Timestamp;
  previousStateHash: string;
  payload: MatchEventPayload;
  syncStatus: SyncStatus;
  deviceId: string;
  retryCount: number;
  lastSyncAttempt?: Timestamp;
  serverAcknowledgedAt?: Timestamp;
}

export type MatchEventPayload =
  | BallBowledPayload
  | WicketFallenPayload
  | InningsStartedPayload
  | InningsEndedPayload
  | MatchEndedPayload
  | TossCompletedPayload
  | PlayerChangedPayload
  | BowlerChangedPayload
  | StrikeSwappedPayload
  | UndoPayload
  | EditBallPayload
  | SuperOverStartedPayload
  | SuperOverEndedPayload
  | DLSAppliedPayload
  | MatchPausedPayload
  | MatchResumedPayload
  | InterruptionStartPayload
  | InterruptionEndPayload;

export interface BallBowledPayload {
  delivery: Delivery;
  updatedScore: InningsScore;
  updatedPartnership: Partnership;
  updatedBowlerStats: BowlerSpellStats;
}

export interface WicketFallenPayload {
  wicket: WicketEvent;
  fallOfWicket: FallOfWicket;
  newBatterId: UUID;
  updatedScore: InningsScore;
  updatedPartnership: Partnership;
}

export interface InningsStartedPayload {
  inningsNumber: number;
  battingTeamId: UUID;
  bowlingTeamId: UUID;
  openers: [UUID, UUID];
  firstBowlerId: UUID;
}

export interface InningsEndedPayload {
  inningsNumber: number;
  finalScore: InningsScore;
  fallOfWickets: FallOfWicket[];
  partnerships: Partnership[];
}

export interface MatchEndedPayload {
  result: MatchResult;
  playerOfMatchId: UUID;
}

export interface TossCompletedPayload {
  toss: TossResult;
  playingXI: PlayingXI;
}

export interface PlayerChangedPayload {
  inningsNumber: number;
  oldPlayerId: UUID;
  newPlayerId: UUID;
  position: 'striker' | 'nonStriker' | 'bowler';
}

export interface BowlerChangedPayload {
  inningsNumber: number;
  oldBowlerId: UUID;
  newBowlerId: UUID;
  overNumber: number;
}

export interface StrikeSwappedPayload {
  inningsNumber: number;
  reason: 'over_end' | 'wicket' | 'manual' | 'odd_run';
}

export interface UndoPayload {
  undoneEventId: UUID;
  undoneEventType: EventType;
  restoredState: unknown;
}

export interface EditBallPayload {
  originalDelivery: Delivery;
  editedDelivery: Delivery;
  reason: string;
}

export interface SuperOverStartedPayload {
  superOverNumber: number;
  battingTeamId: UUID;
  bowlingTeamId: UUID;
  batters: UUID[];
  bowlerId: UUID;
}

export interface SuperOverEndedPayload {
  superOverNumber: number;
  result: SuperOverResult;
}

export interface DLSAppliedPayload {
  dlsRecord: DLSRecord;
}

export interface MatchPausedPayload {
  reason: 'rain' | 'bad_light' | 'injury' | 'other';
}

export interface MatchResumedPayload {
  pausedAt: Timestamp;
  duration: number;
}

export interface InterruptionStartPayload {
  interruptionNumber: number;
  inningsNumber: number;
  oversAtInterruption: number;
  wicketsAtInterruption: number;
}

export interface InterruptionEndPayload {
  interruptionNumber: number;
  oversLost: number;
  revisedOvers: number;
}

// ---------------------------------------------------------------------------
// Scoring Engine Types
// ---------------------------------------------------------------------------

export interface BowlerSpellStats {
  bowlerId: UUID;
  overs: number;
  balls: number;
  maidens: number;
  runs: number;
  wickets: number;
  wides: number;
  noBalls: number;
  economy: number;
  currentOverRuns: number[];
  isCurrentOverMaiden: boolean;
}

export interface BatterInningsStats {
  batterId: UUID;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  dismissal?: WicketEvent;
  isNotOut: boolean;
}

export interface Scorecard {
  matchId: UUID;
  teamA: TeamScorecard;
  teamB: TeamScorecard;
  matchResult: MatchResult;
  playerOfMatchId?: UUID;
  generatedAt: Timestamp;
}

export interface TeamScorecard {
  teamId: UUID;
  teamName: string;
  innings: InningsScorecard[];
  totalRuns: number;
  totalWickets: number;
  totalOvers: number;
  extras: ExtrasBreakdown;
  fallOfWickets: FallOfWicket[];
}

export interface InningsScorecard {
  inningsNumber: number;
  batters: BatterScorecardEntry[];
  bowlers: BowlerScorecardEntry[];
  score: InningsScore;
  partnerships: Partnership[];
  fallOfWickets: FallOfWicket[];
}

export interface BatterScorecardEntry {
  playerId: UUID;
  playerName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  dismissal: string; // e.g., "c Smith b Jones 45(32)"
  isNotOut: boolean;
  battingOrder: number;
}

export interface BowlerScorecardEntry {
  playerId: UUID;
  playerName: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
  wides: number;
  noBalls: number;
  dots: number;
  bowlingOrder: number;
}

// ---------------------------------------------------------------------------
// Match Request Types
// ---------------------------------------------------------------------------

export interface MatchRequest extends BaseEntity {
  requestId: UUID;
  opponentTeamName: string;
  captainName: string;
  captainPhone: string;
  captainWhatsApp?: string;
  proposedDate: Timestamp;
  proposedTime: string;
  preferredVenue: string;
  overs: number;
  notes?: string;
  status: MatchRequestStatus;
  reviewedBy?: UUID;
  reviewedAt?: Timestamp;
  reviewNotes?: string;
  convertedFixtureId?: UUID;
}

// ---------------------------------------------------------------------------
// Backup Types
// ---------------------------------------------------------------------------

export interface BackupMetadata extends BaseEntity {
  backupId: UUID;
  version: string;
  type: 'manual' | 'automatic' | 'scheduled' | 'pre_restore';
  status: BackupStatus;
  size: number; // bytes
  checksum: string;
  entityCounts: Record<string, number>;
  downloadURL?: string;
  expiresAt?: Timestamp;
  errorMessage?: string;
}

export interface DatabaseBackup {
  version: string;
  timestamp: Timestamp;
  teams: Team[];
  players: Player[];
  teamMemberships: TeamMembership[];
  tournaments: Tournament[];
  seasons: Season[];
  groups: Group[];
  fixtures: Fixture[];
  grounds: Ground[];
  matches: Match[];
  matchEvents: MatchEvent[];
  matchRequests: MatchRequest[];
  auditLogs: AuditEntry[];
  appSettings: AppSettings;
}

// ---------------------------------------------------------------------------
// App Settings
// ---------------------------------------------------------------------------

export interface AppSettings extends BaseEntity {
  settingsId: UUID;
  // General
  appName: string;
  defaultOvers: number;
  defaultPowerplayConfig: PowerplayConfig;
  // Tournament defaults
  defaultPointsSystem: PointsSystem;
  defaultQualificationRules: QualificationRules;
  // Player rules
  allowMultiTeamTournament: boolean;
  maxPlayersPerTeam: number;
  // Scoring
  enableDLS: boolean;
  dlsMethod: 'standard' | 'professional';
  enableSuperOver: boolean;
  maxSuperOvers: number;
  // Offline
  maxOfflineEvents: number;
  syncIntervalMs: number;
  deviceLeaseDurationMs: number;
  // Media
  cloudinaryCloudName?: string;
  cloudinaryUploadPreset?: string;
  maxImageSizeMB: number;
  // Backup
  autoBackupEnabled: boolean;
  backupRetentionDays: number;
  backupScheduleCron?: string; // For GitHub Actions
  // Notifications
  whatsAppNumber?: string;
  // Security
  adminEmail: string;
  sessionTimeoutMs: number;
}

// ---------------------------------------------------------------------------
// Utility Types
// ---------------------------------------------------------------------------

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type EntityMap<T extends BaseEntity> = Map<UUID, T>;

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface QueryOptions {
  where?: Array<[string, string, unknown]>;
  orderBy?: string;
  limit?: number;
  startAfter?: unknown;
}

// ---------------------------------------------------------------------------
// Cricket Constants
// ---------------------------------------------------------------------------

export const CRICKET_CONSTANTS = {
  MAX_LEGAL_BALLS_PER_OVER: 6,
  MAX_WICKETS_PER_INNINGS: 10,
  MIN_PLAYERS_PER_TEAM: 11,
  MAX_SQUAD_SIZE: 15,
  DEFAULT_T20_OVERS: 20,
  DEFAULT_ODI_OVERS: 50,
  DEFAULT_TEST_DAYS: 5,
  POWERPLAY_T20: [
    { name: 'PP1', startOver: 1, endOver: 6, maxFieldersOutside: 2 },
  ] as PowerplayPhase[],
  POWERPLAY_ODI: [
    { name: 'PP1', startOver: 1, endOver: 10, maxFieldersOutside: 2 },
    { name: 'PP2', startOver: 11, endOver: 40, maxFieldersOutside: 4 },
    { name: 'PP3', startOver: 41, endOver: 50, maxFieldersOutside: 5 },
  ] as PowerplayPhase[],
  DISMISSAL_CREDITS_BOWLER: [
    DismissalType.BOWLED,
    DismissalType.CAUGHT,
    DismissalType.CAUGHT_AND_BOWLED,
    DismissalType.LBW,
    DismissalType.STUMPED,
    DismissalType.HIT_WICKET,
    DismissalType.OBSTRUCTING_FIELD,
    DismissalType.HIT_BALL_TWICE,
  ] as DismissalType[],
} as const;

// ---------------------------------------------------------------------------
// Type Guards
// ---------------------------------------------------------------------------

export function isDismissalCreditedToBowler(type: DismissalType): boolean {
  return CRICKET_CONSTANTS.DISMISSAL_CREDITS_BOWLER.includes(type);
}

export function getDefaultPowerplayConfig(overs: number): PowerplayConfig {
  if (overs <= 20) {
    return { mandatory: CRICKET_CONSTANTS.POWERPLAY_T20, batting: [], bowling: [] };
  }
  const pps = CRICKET_CONSTANTS.POWERPLAY_ODI.map(pp => ({
    ...pp,
    endOver: Math.min(pp.endOver, overs),
  })).filter(pp => pp.startOver <= overs);
  return { mandatory: pps, batting: [], bowling: [] };
}