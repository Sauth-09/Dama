import React, { createContext, useContext, useState, useMemo } from 'react';
import {
  buildPartialJumpPreview,
  DamaColor,
  DamaGame,
  DamaMove,
  DamaPieceType,
  DamaSquare,
  FILES,
  RANKS,
} from '../engine/damaGame';
import { ChessPiece } from './ChessPiece';

export type BoardTheme =
  | 'walnut'
  | 'green'
  | 'slate'
  | 'ebony'
  | 'marble'
  | 'ocean'
  | 'mahogany'
  | 'plum';

interface BoardThemePalette {
  label: string;
  light: string;
  dark: string;
  coordLight: string;
  coordDark: string;
  frame: string;
  border: string;
}

export const BOARD_THEMES: Record<BoardTheme, BoardThemePalette> = {
  walnut: {
    label: 'Ceviz',
    light: '#F0D9B5',
    dark: '#B58863',
    coordLight: '#7C5A3B',
    coordDark: '#F5E7CE',
    frame: '#2B2118',
    border: '#4A3728',
  },
  green: {
    label: 'Turnuva',
    light: '#EEEED2',
    dark: '#769656',
    coordLight: '#4F6936',
    coordDark: '#F4F4DF',
    frame: '#1D271B',
    border: '#32442E',
  },
  slate: {
    label: 'Kayrak',
    light: '#DCE1E8',
    dark: '#6F8095',
    coordLight: '#3E4C5E',
    coordDark: '#EEF2F6',
    frame: '#1B212A',
    border: '#303B4B',
  },
  ebony: {
    label: 'Abanoz',
    light: '#C5CAD2',
    dark: '#4F5764',
    coordLight: '#353B45',
    coordDark: '#E6E9EE',
    frame: '#171A20',
    border: '#2D323D',
  },
  marble: {
    label: 'Mermer',
    light: '#F4F1EA',
    dark: '#938C82',
    coordLight: '#5C564E',
    coordDark: '#F7F5EF',
    frame: '#23211E',
    border: '#423E38',
  },
  ocean: {
    label: 'Okyanus',
    light: '#DEEBF4',
    dark: '#4F7A9E',
    coordLight: '#2E5270',
    coordDark: '#F0F6FA',
    frame: '#142230',
    border: '#274059',
  },
  mahogany: {
    label: 'Maun',
    light: '#F3DFC8',
    dark: '#8C3F35',
    coordLight: '#61251E',
    coordDark: '#F9ECE0',
    frame: '#291412',
    border: '#4D2723',
  },
  plum: {
    label: 'Mürdüm',
    light: '#EAE4F0',
    dark: '#75608A',
    coordLight: '#4B3B5C',
    coordDark: '#F4F0F8',
    frame: '#201929',
    border: '#3C2E4C',
  },
};

export const BOARD_THEME_OPTIONS: { value: BoardTheme; label: string; palette: BoardThemePalette }[] =
  (
    [
      'walnut',
      'green',
      'slate',
      'ebony',
      'marble',
      'ocean',
      'mahogany',
      'plum',
    ] as BoardTheme[]
  ).map((value) => ({
    value,
    label: BOARD_THEMES[value].label,
    palette: BOARD_THEMES[value],
  }));

const BoardThemeContext = createContext<BoardTheme>('walnut');

export const BoardThemeProvider: React.FC<{ value: BoardTheme; children: React.ReactNode }> = ({
  value,
  children,
}) => <BoardThemeContext.Provider value={value}>{children}</BoardThemeContext.Provider>;

export function useBoardTheme(): BoardTheme {
  return useContext(BoardThemeContext);
}

const PIECE_NAMES_TR: Record<DamaPieceType, string> = {
  p: 'Taş',
  k: 'Dama',
};

interface ChessBoardProps {
  fen: string;
  flipped: boolean;
  interactive: boolean;
  playerColorLimit: DamaColor | null;
  lastMove: { from: DamaSquare; to: DamaSquare; path?: DamaSquare[] } | null;
  hintMove: { from: DamaSquare; to: DamaSquare; path?: DamaSquare[] } | null;
  theme: BoardTheme;
  showCoordinates?: boolean;
  showLegalMoves?: boolean;
  showLastMove?: boolean;
  attached?: boolean;
  onMove: (move: DamaMove) => boolean;
}

function pathStartsWith(path: DamaSquare[], prefix: DamaSquare[]): boolean {
  if (path.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (path[i] !== prefix[i]) return false;
  }
  return true;
}

export const ChessBoard = React.memo<ChessBoardProps>(({
  fen,
  flipped,
  interactive,
  playerColorLimit,
  lastMove,
  hintMove,
  theme,
  showCoordinates = true,
  showLegalMoves = true,
  showLastMove = true,
  attached = false,
  onMove,
}) => {
  const [selectionState, setSelectionState] = useState<{
    fen: string;
    selected: DamaSquare | null;
    pendingPath: DamaSquare[];
  }>({ fen, selected: null, pendingPath: [] });

  const [draggedFrom, setDraggedFrom] = useState<DamaSquare | null>(null);

  const selectedSquare = selectionState.fen === fen ? selectionState.selected : null;
  const pendingPath = useMemo(
    () => (selectionState.fen === fen ? selectionState.pendingPath : []),
    [fen, selectionState],
  );

  const game = useMemo(() => new DamaGame(fen), [fen]);
  const turn = game.turn();

  const allLegalMoves = useMemo<DamaMove[]>(() => {
    if (!interactive) return [];
    if (playerColorLimit && turn !== playerColorLimit) return [];
    return game.moves();
  }, [game, interactive, playerColorLimit, turn]);

  const hasMandatoryCapture = useMemo(
    () => allLegalMoves.length > 0 && allLegalMoves[0].isCapture,
    [allLegalMoves],
  );

  const movableFromSquares = useMemo(() => {
    const set = new Set<DamaSquare>();
    for (const m of allLegalMoves) set.add(m.from);
    return set;
  }, [allLegalMoves]);

  // Active prefix for multi-jump chains or single piece selection
  const activeMoves = useMemo<DamaMove[]>(() => {
    if (!interactive) return [];
    if (pendingPath.length > 0) {
      return allLegalMoves.filter((m) => pathStartsWith(m.path, pendingPath));
    }
    const activeFrom = draggedFrom ?? selectedSquare;
    if (!activeFrom) return [];
    return allLegalMoves.filter((m) => m.from === activeFrom);
  }, [allLegalMoves, draggedFrom, interactive, pendingPath, selectedSquare]);

  // Partial board preview when mid-chain in a multi-capture
  const preview = useMemo(() => {
    if (pendingPath.length >= 2) {
      return buildPartialJumpPreview(fen, pendingPath, activeMoves);
    }
    return {
      board: game.board(),
      capturedSoFar: new Set<DamaSquare>(),
      nextStepTargets: [] as DamaSquare[],
      stepIndex: 0,
    };
  }, [activeMoves, fen, game, pendingPath]);

  const { nextStepTargets, finalDirectTargets } = useMemo(() => {
    const nextTargets = new Map<DamaSquare, boolean>();
    const directTargets = new Map<DamaSquare, DamaMove[]>();
    const stepIdx = pendingPath.length >= 2 ? pendingPath.length : 1;

    for (const m of activeMoves) {
      if (m.path.length > stepIdx) {
        nextTargets.set(m.path[stepIdx], m.isCapture);
      }
      const list = directTargets.get(m.to) ?? [];
      list.push(m);
      directTargets.set(m.to, list);
    }
    return { nextStepTargets: nextTargets, finalDirectTargets: directTargets };
  }, [activeMoves, pendingPath.length]);

  const canControlSquare = (square: DamaSquare): boolean => {
    if (!interactive) return false;
    if (pendingPath.length >= 2) {
      return square === pendingPath[pendingPath.length - 1];
    }
    const piece = game.get(square);
    if (!piece) return false;
    if (piece.color !== turn) return false;
    if (playerColorLimit && piece.color !== playerColorLimit) return false;
    return movableFromSquares.has(square);
  };

  const handleTargetSelection = (targetSquare: DamaSquare): boolean => {
    // 1) If already mid-chain, extend pendingPath by targetSquare
    if (pendingPath.length >= 2) {
      const nextPrefix = [...pendingPath, targetSquare];
      const matching = activeMoves.filter((m) => pathStartsWith(m.path, nextPrefix));
      if (matching.length > 0) {
        const completed = matching.find((m) => m.path.length === nextPrefix.length);
        if (completed && matching.length === 1) {
          const moved = onMove(completed);
          if (moved) {
            setSelectionState({ fen, selected: null, pendingPath: [] });
            setDraggedFrom(null);
          }
          return moved;
        }
        setSelectionState({
          fen,
          selected: targetSquare,
          pendingPath: nextPrefix,
        });
        setDraggedFrom(null);
        return true;
      }
      // Check direct jump to final destination within activeMoves
      const directList = activeMoves.filter((m) => m.to === targetSquare);
      if (directList.length >= 1) {
        const moved = onMove(directList[0]);
        if (moved) {
          setSelectionState({ fen, selected: null, pendingPath: [] });
          setDraggedFrom(null);
        }
        return moved;
      }
      return false;
    }

    // 2) Starting from selectedSquare / draggedFrom
    const origin = draggedFrom ?? selectedSquare;
    if (!origin) return false;
    const movesFromOrigin = allLegalMoves.filter((m) => m.from === origin);

    // Check if targetSquare is a 1st-step landing square
    const stepMatches = movesFromOrigin.filter((m) => m.path[1] === targetSquare);
    const completeAtStep = stepMatches.find((m) => m.path.length === 2);

    // If there's a complete single-step move AND no deeper continuation shares this landing square, commit immediately
    if (completeAtStep && stepMatches.length === 1) {
      const moved = onMove(completeAtStep);
      if (moved) {
        setSelectionState({ fen, selected: null, pendingPath: [] });
        setDraggedFrom(null);
      }
      return moved;
    }

    // If there are multi-jump continuations from this first step, enter step-by-step chain mode
    if (stepMatches.length > 0 && !completeAtStep) {
      setSelectionState({
        fen,
        selected: targetSquare,
        pendingPath: [origin, targetSquare],
      });
      setDraggedFrom(null);
      return true;
    }

    // If user clicked or dragged directly to a unique final destination of a multi-jump move
    const directMatches = movesFromOrigin.filter((m) => m.to === targetSquare);
    if (directMatches.length >= 1) {
      const moved = onMove(directMatches[0]);
      if (moved) {
        setSelectionState({ fen, selected: null, pendingPath: [] });
        setDraggedFrom(null);
      }
      return moved;
    }

    return false;
  };

  const handleSquareClick = (square: DamaSquare) => {
    if (!interactive) return;

    if (pendingPath.length >= 2) {
      // Clicking the active jumping piece cancels the partial chain
      if (square === pendingPath[pendingPath.length - 1]) {
        setSelectionState({ fen, selected: null, pendingPath: [] });
        return;
      }
      if (handleTargetSelection(square)) {
        return;
      }
      // Clicking another valid starting piece switches selection cleanly
      if (movableFromSquares.has(square)) {
        setSelectionState({ fen, selected: square, pendingPath: [] });
      } else {
        setSelectionState({ fen, selected: null, pendingPath: [] });
      }
      return;
    }

    if (selectedSquare && selectedSquare !== square) {
      if (nextStepTargets.has(square) || finalDirectTargets.has(square)) {
        if (handleTargetSelection(square)) return;
      }
    }

    if (selectedSquare === square) {
      setSelectionState({ fen, selected: null, pendingPath: [] });
      return;
    }

    if (canControlSquare(square)) {
      setSelectionState({ fen, selected: square, pendingPath: [] });
    } else {
      setSelectionState({ fen, selected: null, pendingPath: [] });
    }
  };

  const handleDragStart = (e: React.DragEvent, square: DamaSquare) => {
    if (!canControlSquare(square)) {
      e.preventDefault();
      return;
    }
    setDraggedFrom(square);
    if (pendingPath.length < 2) {
      setSelectionState({ fen, selected: square, pendingPath: [] });
    }
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', square);
  };

  const handleDrop = (e: React.DragEvent, targetSquare: DamaSquare) => {
    e.preventDefault();
    const fromSquare = (draggedFrom || e.dataTransfer.getData('text/plain')) as DamaSquare;
    setDraggedFrom(null);
    if (!fromSquare || fromSquare === targetSquare || !interactive) return;
    handleTargetSelection(targetSquare);
  };

  const palette = BOARD_THEMES[theme] ?? BOARD_THEMES.walnut;
  const displayRanks = flipped ? [...RANKS].reverse() : RANKS;
  const displayFiles = flipped ? [...FILES].reverse() : FILES;

  const lastMovePathSet = useMemo(() => {
    const s = new Set<DamaSquare>();
    if (lastMove) {
      s.add(lastMove.from);
      s.add(lastMove.to);
      lastMove.path?.forEach((sq) => s.add(sq));
    }
    return s;
  }, [lastMove]);

  const hintPathSet = useMemo(() => {
    const s = new Set<DamaSquare>();
    if (hintMove) {
      s.add(hintMove.from);
      s.add(hintMove.to);
      hintMove.path?.forEach((sq) => s.add(sq));
    }
    return s;
  }, [hintMove]);

  return (
    <div
      style={{ backgroundColor: palette.frame, borderColor: palette.border }}
      className={`relative w-full aspect-square p-1.5 sm:p-2.5 border select-none touch-manipulation ${
        attached
          ? 'rounded-none short-landscape:rounded-xl short-landscape:max-w-[600px] short-landscape:shadow-2xl'
          : 'max-w-[600px] rounded-xl shadow-2xl'
      }`}
    >
      <div
        className="grid grid-cols-8 grid-rows-8 w-full h-full rounded-md overflow-hidden ring-1 ring-black/40"
        role="grid"
        aria-label="Türk Daması Tahtası"
      >
        {displayRanks.map((rank, rowVisualIdx) =>
          displayFiles.map((file, colVisualIdx) => {
            const square = `${file}${rank}` as DamaSquare;
            const boardRow = 8 - Number(rank);
            const boardCol = FILES.indexOf(file);
            const piece = preview.board[boardRow][boardCol];
            const isLight = (boardRow + boardCol) % 2 === 0;

            const isSelected =
              selectedSquare === square ||
              (pendingPath.length >= 2 && pendingPath[pendingPath.length - 1] === square);
            const isLastMove = showLastMove && lastMovePathSet.has(square);
            const isHint = hintPathSet.has(square);
            const isCapturedInChain = preview.capturedSoFar.has(square);
            const isMustCaptureOrigin =
              interactive &&
              showLegalMoves &&
              hasMandatoryCapture &&
              pendingPath.length === 0 &&
              !selectedSquare &&
              movableFromSquares.has(square);

            const isNextStep = showLegalMoves && nextStepTargets.has(square);
            const isDirectEndTarget = showLegalMoves && finalDirectTargets.has(square);
            const isLegalTarget = isNextStep || isDirectEndTarget;
            const isCaptureTarget =
              isLegalTarget &&
              (Boolean(nextStepTargets.get(square)) ||
                Boolean(finalDirectTargets.get(square)?.some((m) => m.isCapture)));

            const showRankLabel = showCoordinates && colVisualIdx === 0;
            const showFileLabel = showCoordinates && rowVisualIdx === 7;
            const labelColor = isLight ? palette.coordLight : palette.coordDark;

            const canInteractPiece = canControlSquare(square);

            return (
              <button
                key={square}
                type="button"
                onClick={() => handleSquareClick(square)}
                onDragOver={(e) => {
                  if (interactive) e.preventDefault();
                }}
                onDrop={(e) => handleDrop(e, square)}
                style={{ backgroundColor: isLight ? palette.light : palette.dark }}
                aria-label={`${square}${
                  piece
                    ? ` ${piece.color === 'w' ? 'Beyaz' : 'Siyah'} ${PIECE_NAMES_TR[piece.type]}`
                    : ''
                }`}
                className="relative flex items-center justify-center w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:z-10 cursor-pointer"
              >
                {isLastMove && (
                  <span className="absolute inset-0 bg-amber-400/30 pointer-events-none" />
                )}

                {isSelected && (
                  <span className="absolute inset-0 bg-amber-500/45 pointer-events-none" />
                )}

                {isMustCaptureOrigin && (
                  <span className="absolute inset-[4%] rounded-lg ring-2 ring-inset ring-amber-400/75 pointer-events-none" />
                )}

                {isHint && (
                  <span className="absolute inset-0 ring-3 ring-inset ring-sky-400 bg-sky-400/20 pointer-events-none z-10" />
                )}

                {showRankLabel && (
                  <span
                    style={{ color: labelColor }}
                    className="absolute top-0.5 left-1 text-[10px] sm:text-[11px] font-mono-tabular font-semibold leading-none pointer-events-none"
                  >
                    {rank}
                  </span>
                )}
                {showFileLabel && (
                  <span
                    style={{ color: labelColor }}
                    className="absolute bottom-0.5 right-1 text-[10px] sm:text-[11px] font-mono-tabular font-semibold leading-none pointer-events-none"
                  >
                    {file}
                  </span>
                )}

                {isLegalTarget && !isCaptureTarget && (
                  <span className="w-[28%] h-[28%] rounded-full bg-black/28 pointer-events-none z-10 transition-transform duration-150" />
                )}

                {isLegalTarget && isCaptureTarget && (
                  <span
                    className={`rounded-full pointer-events-none z-10 ${
                      isNextStep
                        ? 'w-[34%] h-[34%] bg-amber-400/85 ring-4 ring-black/25'
                        : 'w-[28%] h-[28%] bg-amber-300/65 ring-2 ring-black/25'
                    }`}
                  />
                )}

                {piece && (
                  <div
                    draggable={canInteractPiece}
                    onDragStart={(e) => handleDragStart(e, square)}
                    className={`w-[86%] h-[86%] z-20 transition-all duration-150 ${
                      isSelected ? 'scale-105' : ''
                    } ${isCapturedInChain ? 'opacity-30 scale-90 grayscale' : ''} ${
                      canInteractPiece ? 'cursor-grab active:cursor-grabbing' : ''
                    }`}
                  >
                    <ChessPiece type={piece.type} color={piece.color} />
                  </div>
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
});

ChessBoard.displayName = 'ChessBoard';
