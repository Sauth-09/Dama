import React, { createContext, useContext, useId } from 'react';
import { DamaColor, DamaPieceType } from '../engine/damaGame';

export type PieceSet = 'classic' | 'neo' | 'wood' | 'royal' | 'steel';

export const PIECE_SET_OPTIONS: { value: PieceSet; label: string }[] = [
  { value: 'classic', label: 'Klasik' },
  { value: 'neo', label: 'Modern' },
  { value: 'wood', label: 'Ahşap' },
  { value: 'royal', label: 'Kraliyet' },
  { value: 'steel', label: 'Çelik' },
];

const PieceSetContext = createContext<PieceSet>('classic');

export const PieceSetProvider: React.FC<{ value: PieceSet; children: React.ReactNode }> = ({
  value,
  children,
}) => <PieceSetContext.Provider value={value}>{children}</PieceSetContext.Provider>;

function usePieceSet(): PieceSet {
  return useContext(PieceSetContext);
}

interface PiecePalette {
  stops: [string, string, string];
  sideEdge: string;
  stroke: string;
  ridgeStroke: string;
  rimHighlight: string;
  crownFill: string;
  crownStroke: string;
}

function getPiecePalette(set: PieceSet, isWhite: boolean): PiecePalette {
  switch (set) {
    case 'neo':
      return isWhite
        ? {
            stops: ['#FFFFFF', '#EFF3F8', '#D3DCE8'],
            sideEdge: '#AEB9C9',
            stroke: '#1E242E',
            ridgeStroke: '#7A8699',
            rimHighlight: '#FFFFFF',
            crownFill: '#D97706',
            crownStroke: '#78350F',
          }
        : {
            stops: ['#373D49', '#20242C', '#111419'],
            sideEdge: '#090B0E',
            stroke: '#07080B',
            ridgeStroke: '#9BA5B7',
            rimHighlight: '#677183',
            crownFill: '#FBBF24',
            crownStroke: '#78350F',
          };
    case 'wood':
      return isWhite
        ? {
            stops: ['#FAE4BC', '#E5B977', '#BC8640'],
            sideEdge: '#8D5E23',
            stroke: '#46280E',
            ridgeStroke: '#7B4C1D',
            rimHighlight: '#FFF6DF',
            crownFill: '#7C2D12',
            crownStroke: '#431407',
          }
        : {
            stops: ['#7A4624', '#4F2A13', '#2B1508'],
            sideEdge: '#180B03',
            stroke: '#140802',
            ridgeStroke: '#D8A262',
            rimHighlight: '#A3683E',
            crownFill: '#F5C451',
            crownStroke: '#6B3E07',
          };
    case 'royal':
      return isWhite
        ? {
            stops: ['#FFFDF9', '#F5EBD8', '#DECBA5'],
            sideEdge: '#B49A6A',
            stroke: '#2C2213',
            ridgeStroke: '#C6922B',
            rimHighlight: '#FFFFFF',
            crownFill: '#C6922B',
            crownStroke: '#5B3E0D',
          }
        : {
            stops: ['#31343D', '#1B1D24', '#0D0E12'],
            sideEdge: '#060709',
            stroke: '#050608',
            ridgeStroke: '#F2C65A',
            rimHighlight: '#5F6677',
            crownFill: '#F2C65A',
            crownStroke: '#5B3E0D',
          };
    case 'steel':
      return isWhite
        ? {
            stops: ['#F8FAFC', '#DCE4EE', '#9EB0C5'],
            sideEdge: '#6E8199',
            stroke: '#1E293B',
            ridgeStroke: '#475569',
            rimHighlight: '#FFFFFF',
            crownFill: '#0F172A',
            crownStroke: '#334155',
          }
        : {
            stops: ['#4B5A6E', '#253244', '#0F172A'],
            sideEdge: '#060A14',
            stroke: '#060B15',
            ridgeStroke: '#CBD5E1',
            rimHighlight: '#8395AE',
            crownFill: '#FBBF24',
            crownStroke: '#1E293B',
          };
    case 'classic':
    default:
      return isWhite
        ? {
            stops: ['#FFFDF8', '#F4ECDD', '#D6C7AE'],
            sideEdge: '#AB9B80',
            stroke: '#25221E',
            ridgeStroke: '#6A5F4D',
            rimHighlight: '#FFFFFF',
            crownFill: '#B45309',
            crownStroke: '#451A03',
          }
        : {
            stops: ['#414752', '#242830', '#13161B'],
            sideEdge: '#090A0D',
            stroke: '#0C0D10',
            ridgeStroke: '#C2BCB0',
            rimHighlight: '#616875',
            crownFill: '#FBBF24',
            crownStroke: '#451A03',
          };
  }
}

interface ChessPieceProps {
  type: DamaPieceType;
  color: DamaColor;
  pieceSet?: PieceSet;
  className?: string;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  pieceSet: propPieceSet,
  className = 'w-full h-full',
}) => {
  const ctxPieceSet = usePieceSet();
  const activeSet: PieceSet = propPieceSet ?? ctxPieceSet ?? 'classic';
  const uid = useId().replace(/:/g, '');
  const isWhite = color === 'w';
  const fillId = `dama-fill-${activeSet}-${color}-${uid}`;
  const palette = getPiecePalette(activeSet, isWhite);
  const isDama = type === 'k';
  const isNeo = activeSet === 'neo';
  const isRoyal = activeSet === 'royal';

  const topCy = isDama ? 20.5 : 21.5;

  return (
    <svg
      viewBox="0 0 45 45"
      className={`select-none pointer-events-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={fillId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={palette.stops[0]} />
          <stop offset="55%" stopColor={palette.stops[1]} />
          <stop offset="100%" stopColor={palette.stops[2]} />
        </radialGradient>
      </defs>

      {/* Extra lower stacked layer for Dama (King) */}
      {isDama && (
        <ellipse
          cx="22.5"
          cy="26.5"
          rx="16.8"
          ry="15.2"
          fill={palette.sideEdge}
          stroke={palette.stroke}
          strokeWidth="1.4"
        />
      )}

      {/* Main 3D thickness edge */}
      <ellipse
        cx="22.5"
        cy={isDama ? 23.4 : 24.4}
        rx="16.8"
        ry="15.2"
        fill={palette.sideEdge}
        stroke={palette.stroke}
        strokeWidth="1.4"
      />

      {/* Top Disc Face */}
      <ellipse
        cx="22.5"
        cy={topCy}
        rx="16.6"
        ry="15.0"
        fill={`url(#${fillId})`}
        stroke={palette.stroke}
        strokeWidth="1.5"
      />

      {/* Subtle top-left bevel highlight */}
      <path
        d={`M 9.2,${topCy - 5.5} A 14.8,13.2 0 0,1 35.8,${topCy - 5.5}`}
        fill="none"
        stroke={palette.rimHighlight}
        strokeWidth="1.15"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />

      {/* Concentric lathe rings */}
      {!isNeo && (
        <>
          <ellipse
            cx="22.5"
            cy={topCy}
            rx="13.2"
            ry="11.8"
            fill="none"
            stroke={palette.ridgeStroke}
            strokeWidth={isRoyal ? '1.3' : '1.0'}
            strokeOpacity={isRoyal ? '0.88' : '0.45'}
          />
          <ellipse
            cx="22.5"
            cy={topCy}
            rx="9.4"
            ry="8.3"
            fill="none"
            stroke={palette.ridgeStroke}
            strokeWidth={isDama ? '1.25' : '0.9'}
            strokeOpacity={isDama ? '0.85' : '0.38'}
          />
        </>
      )}

      {isNeo && (
        <ellipse
          cx="22.5"
          cy={topCy}
          rx="11.6"
          ry="10.4"
          fill="none"
          stroke={palette.ridgeStroke}
          strokeWidth="1.1"
          strokeOpacity="0.45"
        />
      )}

      {/* Normal Pul Center Recess vs Dama Crown Crest */}
      {!isDama ? (
        <ellipse
          cx="22.5"
          cy={topCy}
          rx="5.2"
          ry="4.5"
          fill="none"
          stroke={palette.ridgeStroke}
          strokeWidth="1.0"
          strokeOpacity="0.35"
        />
      ) : (
        <g>
          {/* Dama Crown Medallion */}
          <ellipse
            cx="22.5"
            cy={topCy}
            rx="8.4"
            ry="7.5"
            fill={palette.crownFill}
            fillOpacity="0.16"
            stroke={palette.crownFill}
            strokeWidth="1.2"
          />
          <path
            d={`M 16.5,${topCy + 3.4} L 15.6,${topCy - 2.3} L 19.3,${topCy + 0.4} L 22.5,${topCy - 4.2} L 25.7,${topCy + 0.4} L 29.4,${topCy - 2.3} L 28.5,${topCy + 3.4} Z`}
            fill={palette.crownFill}
            stroke={palette.crownStroke}
            strokeWidth="1.0"
            strokeLinejoin="round"
          />
          <circle cx="15.6" cy={topCy - 2.9} r="1.0" fill={palette.crownFill} />
          <circle cx="22.5" cy={topCy - 4.9} r="1.15" fill={palette.crownFill} />
          <circle cx="29.4" cy={topCy - 2.9} r="1.0" fill={palette.crownFill} />
        </g>
      )}
    </svg>
  );
};

export const DamaPiece = ChessPiece;
