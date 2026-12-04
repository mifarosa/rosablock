import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { DigDifficulty, GameMode } from '../constants/modes';
import {
  CLEAR_ANIM_MS,
  addTime,
  advanceRest,
  createGame,
  fastDropStep,
  finishClear,
  getGhostRow,
  gravityFor,
  hardDrop,
  holdPiece,
  movePiece,
  revive,
  rotatePiece,
  stepDown,
  togglePause,
  type GameState,
} from '../game/engine';

// The engine lives in src/game/engine.ts; re-exported so screens can keep importing from here.
export * from '../game/engine';

// ---------------------------------------------------------------------------
// React hook
// ---------------------------------------------------------------------------

const CLOCK_INTERVAL_MS = 50;
const SLOW_MIN_GRAVITY_MS = 700;

export interface TetrisApi {
  state: GameState;
  ghostRow: number | null;
  gravityMs: number;
  moveLeft: () => void;
  moveRight: () => void;
  rotateCW: () => void;
  rotateCCW: () => void;
  hold: () => void;
  revive: () => void;
  /** Drops `rows` rows (default 1); returns true if the piece landed during it. */
  fastDrop: (rows?: number) => boolean;
  hardDrop: () => void;
  togglePause: () => void;
  restart: () => void;
}

export function useTetris(
  mode: GameMode,
  initial: GameState | null = null,
  difficulty?: DigDifficulty,
): TetrisApi {
  const [state, setState] = useState<GameState>(() => initial ?? createGame(mode, { difficulty }));
  // The ref is the source of truth so timers and rapid touch events never see stale state.
  const stateRef = useRef<GameState>(state);
  const lastTsRef = useRef<number>(Date.now());

  /** Syncs the game clock, then applies a pure transition. */
  const commit = useCallback((transition: (s: GameState) => GameState) => {
    const now = Date.now();
    const current = stateRef.current;
    const delta = now - lastTsRef.current;
    const timed = advanceRest(addTime(current, delta), delta);
    lastTsRef.current = now;
    const next = transition(timed);
    if (next !== current) {
      stateRef.current = next;
      setState(next);
    }
  }, []);

  const status = state.status;
  // Party's slow-down stretches the gravity interval (never below 700ms) while it lasts.
  const baseGravityMs = gravityFor(state.mode, state.level);
  const gravityMs = state.slowMsLeft > 0 ? Math.max(baseGravityMs * 3, SLOW_MIN_GRAVITY_MS) : baseGravityMs;

  // Gravity.
  useEffect(() => {
    if (status !== 'playing') return undefined;
    const id = setInterval(() => commit(stepDown), gravityMs);
    return () => clearInterval(id);
  }, [status, gravityMs, commit]);

  // Line clear: after the flash, collapse the rows and continue.
  const clearing = state.clearingRows.length > 0;
  useEffect(() => {
    if (!clearing || status !== 'playing') return undefined;
    const id = setTimeout(() => commit(finishClear), CLEAR_ANIM_MS);
    return () => clearTimeout(id);
  }, [clearing, status, commit]);

  // Clock: drives the timer display and ends Ultra when time is up.
  useEffect(() => {
    if (status !== 'playing') return undefined;
    const id = setInterval(() => commit((s) => s), CLOCK_INTERVAL_MS);
    return () => clearInterval(id);
  }, [status, commit]);

  // Auto-pause when the app goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (appState) => {
      if (appState !== 'active' && stateRef.current.status === 'playing') {
        commit(togglePause);
      }
    });
    return () => sub.remove();
  }, [commit]);

  const ghostRow = useMemo(
    () => (state.piece ? getGhostRow(state.grid, state.piece) : null),
    [state.grid, state.piece],
  );

  const moveLeft = useCallback(() => commit((s) => movePiece(s, -1)), [commit]);
  const moveRight = useCallback(() => commit((s) => movePiece(s, 1)), [commit]);
  const rotateCW = useCallback(() => commit((s) => rotatePiece(s, 1)), [commit]);
  const rotateCCW = useCallback(() => commit((s) => rotatePiece(s, -1)), [commit]);
  const holdAction = useCallback(() => commit(holdPiece), [commit]);
  const reviveAction = useCallback(() => commit(revive), [commit]);
  const fastDropAction = useCallback(
    (rows = 1): boolean => {
      let landed = false;
      commit((s) => {
        let current = s;
        for (let i = 0; i < rows && !landed; i++) {
          const step = fastDropStep(current);
          current = step.state;
          landed = step.locked;
        }
        return current;
      });
      return landed;
    },
    [commit],
  );
  const hardDropAction = useCallback(() => commit(hardDrop), [commit]);
  const togglePauseAction = useCallback(() => commit(togglePause), [commit]);

  const restart = useCallback(() => {
    const fresh = createGame(mode, { difficulty: stateRef.current.difficulty ?? difficulty });
    lastTsRef.current = Date.now();
    stateRef.current = fresh;
    setState(fresh);
  }, [mode]);

  return {
    state,
    ghostRow,
    gravityMs,
    moveLeft,
    moveRight,
    rotateCW,
    rotateCCW,
    hold: holdAction,
    revive: reviveAction,
    fastDrop: fastDropAction,
    hardDrop: hardDropAction,
    togglePause: togglePauseAction,
    restart,
  };
}
