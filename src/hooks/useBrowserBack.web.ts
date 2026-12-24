import { useEffect, useRef } from 'react';

/**
 * Makes the browser's back button go back inside the app while `active` (any page but the home
 * page) instead of leaving the site. `onBack` returns true when there is still something to go
 * back from afterwards.
 */
export function useBrowserBack(active: boolean, onBack: () => boolean): void {
  const latest = useRef(onBack);
  latest.current = onBack;

  useEffect(() => {
    if (!active) return undefined;
    let pushed = true;
    window.history.pushState({ rosablock: true }, '');
    const onPop = () => {
      pushed = latest.current();
      if (pushed) window.history.pushState({ rosablock: true }, '');
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      // Left through a button in the app: drop the entry that was added for the back button.
      if (pushed) window.history.back();
    };
  }, [active]);
}
