import { useEffect, useRef } from 'react';
import { DropRamp } from '../utils/dropRamp';
import type { GameKeyActions, GameKeyOptions } from './useGameKeys';

const REPEAT_DELAY_MS = 170;
const REPEAT_INTERVAL_MS = 55;
const DOWN_INTERVAL_MS = 30;

/** Keys are matched by position (`code`), so they work the same on every keyboard layout. */
type KeyName = Exclude<keyof GameKeyActions, 'togglePause'>;
const KEYS: Record<string, KeyName> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowDown: 'down',
  ArrowUp: 'rotate',
  KeyX: 'rotate',
  KeyZ: 'rotateBack',
  Space: 'hardDrop',
  KeyC: 'hold',
  ShiftLeft: 'hold',
  ShiftRight: 'hold',
};
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);

/** A phone or tablet without a mouse most likely has no keyboard to explain. */
export const HAS_KEYBOARD: boolean =
  typeof window !== 'undefined' && window.matchMedia('(any-pointer: fine)').matches;

/** Keyboard controls: arrows, space, Z / X, C or shift, P or escape. */
export function useGameKeys(actions: GameKeyActions, options: GameKeyOptions): void {
  const latest = useRef({ actions, options });
  latest.current = { actions, options };

  useEffect(() => {
    // Keys that are held down, with how to stop their repeat. The browser's own key repeat is
    // ignored: its speed depends on the player's system settings.
    const held = new Map<string, () => void>();
    const release = (code: string) => {
      held.get(code)?.();
      held.delete(code);
    };
    const releaseAll = () => [...held.keys()].forEach(release);

    const repeat = (code: string, delayMs: number, everyMs: number, tick: () => boolean) => {
      let interval: ReturnType<typeof setInterval> | undefined;
      const stop = () => {
        clearTimeout(timeout);
        clearInterval(interval);
      };
      const timeout = setTimeout(() => {
        interval = setInterval(() => {
          if (!latest.current.options.playing || tick()) stop();
        }, everyMs);
      }, delayMs);
      held.set(code, stop);
    };

    const press = (code: string, name: KeyName) => {
      held.set(code, () => {});
      const act = () => latest.current.actions;
      if (name === 'left' || name === 'right') {
        // The newest direction wins when both are down.
        release(name === 'left' ? 'ArrowRight' : 'ArrowLeft');
        act()[name]();
        repeat(code, REPEAT_DELAY_MS, REPEAT_INTERVAL_MS, () => {
          act()[name]();
          return false;
        });
      } else if (name === 'down') {
        const ramp = new DropRamp();
        if (act().down(ramp.step(Date.now()))) return;
        repeat(code, REPEAT_DELAY_MS, DOWN_INTERVAL_MS, () => {
          const rows = ramp.step(Date.now());
          return rows > 0 && act().down(rows);
        });
      } else {
        act()[name]();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const { options: now, actions: act } = latest.current;
      const name = KEYS[event.code];
      const pause = PAUSE_KEYS.has(event.code) && now.canPause;
      if (!pause && !(name && now.playing)) return;

      // Neither scroll the page nor press the button that was clicked last.
      event.preventDefault();
      event.stopPropagation();
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      if (event.repeat || held.has(event.code)) return;

      if (pause) {
        releaseAll();
        act.togglePause();
      } else if (name) {
        press(event.code, name);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => release(event.code);

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', releaseAll);
      releaseAll();
    };
  }, []);
}
