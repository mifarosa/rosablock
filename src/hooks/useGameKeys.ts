export interface GameKeyActions {
  left: () => void;
  right: () => void;
  /** Drops this many rows; returns true when the piece landed (the held key then stops). */
  down: (rows: number) => boolean;
  rotate: () => void;
  rotateBack: () => void;
  hardDrop: () => void;
  hold: () => void;
  togglePause: () => void;
}

export interface GameKeyOptions {
  /** Pieces may be moved. */
  playing: boolean;
  /** The pause key works (not during the countdown, after the end or on another page). */
  canPause: boolean;
}

/** Keyboard controls exist on the web only (useGameKeys.web.ts). */
export function useGameKeys(_actions: GameKeyActions, _options: GameKeyOptions): void {}

/** Whether to explain the keyboard in "How to play". */
export const HAS_KEYBOARD: boolean = false;
