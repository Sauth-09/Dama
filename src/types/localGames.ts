import {
  CaptureRule,
  DamaColor,
  DamaPieceType,
  DamaSquare,
} from '../engine/damaGame';
import { TimeControlOption } from '../components/NewGameModal';

export interface MoveRecord {
  san: string;
  uci: string;
  from: DamaSquare;
  to: DamaSquare;
  path?: DamaSquare[];
  fenAfter: string;
  color: DamaColor;
  piece: DamaPieceType;
  captured?: DamaPieceType;
  capturedCount?: number;
  promoted?: boolean;
  playedAt?: number;
}

export interface LocalGameResult {
  winner: DamaColor | 'draw';
  title: string;
  reason: string;
}

export interface LocalGameSlot {
  id: string;
  mode: 'bot' | 'local';
  humanColor: DamaColor;
  maiaElo: number;
  captureRule?: CaptureRule;
  timeControl: TimeControlOption;
  fen: string;
  moves: MoveRecord[];
  whiteTimeMs: number;
  blackTimeMs: number;
  status: 'PLAYING' | 'GAME_OVER';
  result: LocalGameResult | null;
  countedInStats?: boolean;
  countedInGlobalStats?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PlayerStatsSummary {
  played: number;
  wins: number;
  draws: number;
  losses: number;
}
