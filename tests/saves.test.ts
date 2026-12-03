import { describe, expect, it, vi } from 'vitest';

// saves.ts stores games in AsyncStorage; parsing is what is tested here.
vi.mock('@react-native-async-storage/async-storage', () => ({ default: {} }));

const { parseSavedGame, isPristine } = await import('../src/utils/saves');
const { createGame, hardDrop } = await import('../src/game/engine');
const { createPacing, interstitialDue, noteAdShown, noteGameStart, INTERSTITIAL_MIN_GAP_MS } = await import(
  '../src/ads/adPacing'
);

const roundTrip = (v: unknown) => JSON.parse(JSON.stringify(v));

describe('saved games', () => {
  it('a saved game comes back paused and unchanged', () => {
    const game = hardDrop(createGame('marathon'));
    const back = parseSavedGame(roundTrip(game), 'marathon');
    expect(back).not.toBeNull();
    expect(back!.status).toBe('paused');
    expect(back!.grid).toEqual(game.grid);
    expect(back!.score).toBe(game.score);
  });

  it('rejects a save from another mode, a broken grid or an overlapping piece', () => {
    const game = createGame('marathon');
    expect(parseSavedGame(roundTrip(game), 'sprint')).toBeNull();
    expect(parseSavedGame({ ...roundTrip(game), grid: [[null]] }, 'marathon')).toBeNull();
    const full = game.grid.map((row) => row.map(() => 'G'));
    expect(parseSavedGame({ ...roundTrip(game), grid: full }, 'marathon')).toBeNull();
    expect(parseSavedGame({ ...roundTrip(game), score: -5 }, 'marathon')).toBeNull();
    expect(parseSavedGame('nonsense', 'marathon')).toBeNull();
  });

  it('a game that has not really started is not worth saving', () => {
    expect(isPristine(createGame('dig'))).toBe(true);
    expect(isPristine(hardDrop(createGame('marathon')))).toBe(false);
  });
});

describe('ad pacing', () => {
  it('an interstitial needs two new games and a quiet gap since the last ad', () => {
    const p = createPacing();
    const t0 = 1_000_000;
    noteGameStart(p);
    expect(interstitialDue(p, t0)).toBe(false);
    noteGameStart(p);
    expect(interstitialDue(p, t0)).toBe(true);
    noteAdShown(p, t0);
    noteGameStart(p);
    noteGameStart(p);
    expect(interstitialDue(p, t0 + INTERSTITIAL_MIN_GAP_MS - 1)).toBe(false);
    expect(interstitialDue(p, t0 + INTERSTITIAL_MIN_GAP_MS)).toBe(true);
  });
});
