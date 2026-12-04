import { describe, expect, it } from 'vitest';
import { BOARD_COLS, BOARD_ROWS, TETROMINO_TYPES, getMatrix, type TetrominoType } from '../src/constants/tetrominos';
import { SPRINT_TARGET_LINES, ULTRA_DURATION_MS } from '../src/constants/modes';
import {
  LOCK_DELAY_MS,
  MAX_LOCK_RESETS,
  REVIVE_CLEAR_ROWS,
  addTime,
  advanceRest,
  canRevive,
  clearLines,
  createEmptyGrid,
  createGame,
  finishClear,
  hardDrop,
  holdPiece,
  movePiece,
  revive,
  rotatePiece,
  type Cell,
  type GameState,
  type Grid,
} from '../src/game/engine';

const fullRow = (hole = -1): Cell[] =>
  Array.from({ length: BOARD_COLS }, (_, c) => (c === hole ? null : ('G' as const)));

/** A grid whose bottom `n` rows are full except for column `hole`. */
function wellGrid(n: number, hole = 0): Grid {
  const grid = createEmptyGrid();
  for (let i = 0; i < n; i++) grid[BOARD_ROWS - 1 - i] = fullRow(hole);
  return grid;
}

/** A vertical I piece whose blocks sit in board column `col`. */
function verticalI(col: number) {
  const m = getMatrix('I', 1);
  const offset = m[0]!.findIndex((v, c) => m.some((row) => row[c]));
  return { type: 'I' as const, rotation: 1 as const, row: 0, col: col - offset };
}

/** Hard-drops the piece and finishes the line-clear flash, as the screen would. */
const dropAndClear = (s: GameState) => finishClear(hardDrop(s));

describe('board', () => {
  it('clearLines removes full rows and pads the top', () => {
    const grid = wellGrid(2, -1);
    grid[BOARD_ROWS - 3] = fullRow(4);
    const { grid: out, cleared } = clearLines(grid);
    expect(cleared).toBe(2);
    expect(out).toHaveLength(BOARD_ROWS);
    expect(out[BOARD_ROWS - 1]).toEqual(fullRow(4));
    expect(out[0]!.every((c) => c === null)).toBe(true);
  });
});

describe('7-bag randomizer', () => {
  it('deals every piece once per bag of seven', () => {
    let s = createGame('marathon');
    const seen: TetrominoType[] = [];
    for (let i = 0; i < 28; i++) {
      seen.push(s.piece!.type as TetrominoType);
      // Empty the board after each drop so the stack never tops out.
      s = { ...hardDrop(s), grid: createEmptyGrid() };
    }
    for (let bag = 0; bag < 4; bag++) {
      expect([...seen.slice(bag * 7, bag * 7 + 7)].sort()).toEqual([...TETROMINO_TYPES].sort());
    }
  });
});

describe('scoring', () => {
  const tetris = (s: GameState) => dropAndClear({ ...s, grid: wellGrid(4), piece: verticalI(0) });
  const dropBonus = (s: GameState) => {
    const landed = hardDrop({ ...s, grid: wellGrid(4), piece: verticalI(0) });
    return landed.score - s.score;
  };

  it('a four-row clear on an emptied board is a Tetris plus a perfect clear', () => {
    const s = createGame('marathon');
    const after = tetris(s);
    expect(after.lines).toBe(4);
    expect(after.lastClear).toMatchObject({ rows: 4, perfect: true, backToBack: false });
    expect(after.score).toBe(dropBonus(s) + 800 + 2000);
  });

  it('back-to-back Tetrises score x1.5 and chained clears add a combo bonus', () => {
    const first = tetris(createGame('marathon'));
    const second = tetris(first);
    expect(second.lastClear).toMatchObject({ backToBack: true, combo: 1 });
    expect(second.score - first.score).toBe(dropBonus(first) + 1200 + 50 + 2000);
  });

  it('a single row at level 1 is worth 100 and leaves the rest of the board', () => {
    const s = createGame('marathon');
    const grid = wellGrid(1);
    grid[BOARD_ROWS - 2]![5] = 'G'; // a lone block keeps this from being a perfect clear
    const landed = hardDrop({ ...s, grid, piece: verticalI(0) });
    const after = finishClear(landed);
    expect(after.lines).toBe(1);
    expect(after.lastClear).toMatchObject({ rows: 1, perfect: false, points: 100 });
    expect(after.score - landed.score).toBe(100);
    // The row above dropped into place: the lone block and the rest of the I piece.
    expect(after.grid[BOARD_ROWS - 1]![5]).toBe('G');
    expect(after.grid[BOARD_ROWS - 1]![0]).toBe('I');
  });
});

describe('lock delay', () => {
  /** The first piece of a new game, resting on the floor of an empty board. */
  function onFloor(): GameState {
    const s = { ...createGame('marathon'), grid: createEmptyGrid() };
    const p = s.piece!;
    const bottom = hardDrop(s).lastLock!.cells.reduce((m, [r]) => Math.max(m, r), 0);
    const height = getMatrix(p.type, p.rotation).findLastIndex((row) => row.some(Boolean));
    return { ...s, piece: { ...p, row: bottom - height } };
  }

  it('locks only after the delay', () => {
    const g = onFloor();
    const waited = advanceRest(g, LOCK_DELAY_MS - 1);
    expect(waited.piece).toEqual(g.piece);
    const locked = advanceRest(waited, 1);
    expect(locked.lockSeq).toBe(g.lockSeq + 1);
  });

  it('moving a resting piece restarts the timer, but only MAX_LOCK_RESETS times', () => {
    let g = onFloor();
    for (let i = 0; i < MAX_LOCK_RESETS; i++) {
      g = advanceRest(g, LOCK_DELAY_MS - 10);
      g = movePiece(g, i % 2 ? 1 : -1);
      expect(g.restMs).toBe(0);
    }
    g = advanceRest(g, LOCK_DELAY_MS - 10);
    g = movePiece(g, 1);
    expect(g.restMs).toBe(LOCK_DELAY_MS - 10);
  });
});

describe('moves', () => {
  it('rotation kicks a T piece off the left wall', () => {
    const s = createGame('marathon');
    // T pointing left (rotation 3) pressed against the wall: rotating needs a kick to the right.
    const m = getMatrix('T', 3);
    const left = Math.min(...m.flatMap((row) => row.map((v, c) => (v ? c : 99))));
    const g: GameState = { ...s, piece: { type: 'T', rotation: 3, row: 5, col: -left } };
    const r = rotatePiece(g, 1);
    expect(r.piece!.rotation).toBe(0);
    expect(r.piece!.col).toBeGreaterThanOrEqual(g.piece!.col);
  });

  it('hold works once per piece and swaps back after the next piece', () => {
    const s = createGame('marathon');
    const first = s.piece!.type;
    const held = holdPiece(s);
    expect(held.held).toBe(first);
    expect(held.piece!.type).toBe(s.next);
    expect(holdPiece(held)).toBe(held);
    const next = { ...hardDrop(held), grid: createEmptyGrid() };
    const swapped = holdPiece(next);
    expect(swapped.piece!.type).toBe(first);
  });
});

describe('modes', () => {
  it('Sprint finishes at the target line count', () => {
    const s: GameState = { ...createGame('sprint'), lines: SPRINT_TARGET_LINES - 4 };
    const after = dropAndClear({ ...s, grid: wellGrid(4), piece: verticalI(0) });
    expect(after.status).toBe('finished');
  });

  it('Ultra finishes when the two minutes are up', () => {
    const s = createGame('ultra');
    expect(addTime(s, ULTRA_DURATION_MS - 1).status).toBe('playing');
    const done = addTime(s, ULTRA_DURATION_MS + 500);
    expect(done.status).toBe('finished');
    expect(done.elapsedMs).toBe(ULTRA_DURATION_MS);
  });

  it('a game can be revived once, not in Sprint', () => {
    const grid = createEmptyGrid().map(() => fullRow(3));
    const over: GameState = { ...createGame('marathon'), grid, piece: null, status: 'over' };
    expect(canRevive(over)).toBe(true);
    const back = revive(over);
    expect(back.status).toBe('paused');
    expect(back.grid.slice(0, REVIVE_CLEAR_ROWS).flat().every((c) => c === null)).toBe(true);
    expect(back.grid[REVIVE_CLEAR_ROWS]).toEqual(fullRow(3));
    expect(canRevive({ ...back, status: 'over' })).toBe(false);
    expect(canRevive({ ...over, mode: 'sprint' })).toBe(false);
  });
});
