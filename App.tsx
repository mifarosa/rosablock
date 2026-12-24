import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { maybeShowInterstitial } from './src/ads/interstitial';
import { startAds } from './src/ads/rewarded';
import { AppProvider, useApp } from './src/app/AppContext';
import ErrorBoundary from './src/app/ErrorBoundary';
import { Dialog, DialogButton, DialogText } from './src/components/Dialog';
import { DIG_DIFFICULTIES, DIG_ROWS, type DigDifficulty, type GameMode } from './src/constants/modes';
import NavBar, { type NavPage } from './src/components/NavBar';
import { useBrowserBack } from './src/hooks/useBrowserBack';
import type { GameState } from './src/hooks/useTetris';
import { useWideLayout } from './src/hooks/useWideLayout';
import type { StringKey } from './src/i18n/strings';
import GameScreen from './src/screens/GameScreen';
import HomeScreen from './src/screens/HomeScreen';
import HowToPlayScreen from './src/screens/HowToPlayScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { clearGame, loadSavedGames, type SavedGames } from './src/utils/saves';
import { EMPTY_HIGH_SCORES, loadHighScores, type HighScores } from './src/utils/storage';

type Screen =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'howto'; first: boolean }
  // `initial` is a saved game to continue, or null for a fresh one.
  | { name: 'game'; mode: GameMode; initial: GameState | null; difficulty?: DigDifficulty };

function Root() {
  const { theme, t, settings, update } = useApp();
  // The how-to-play page opens by itself the very first time.
  const [screen, setScreen] = useState<Screen>(() =>
    settings.seenHowTo ? { name: 'home' } : { name: 'howto', first: true },
  );
  const [highScores, setHighScores] = useState<HighScores>(EMPTY_HIGH_SCORES);
  const [savedGames, setSavedGames] = useState<SavedGames>({});
  // A mode with a saved game asks (in the app's own dialog) whether to continue or start over.
  const [pendingMode, setPendingMode] = useState<GameMode | null>(null);

  useEffect(() => {
    startAds(); // have the first rewarded ad ready by the time a game can end
    let alive = true;
    void loadSavedGames().then((games) => {
      if (alive) setSavedGames(games);
    });
    void loadHighScores().then((scores) => {
      if (alive) setHighScores(scores);
    });
    return () => {
      alive = false;
    };
  }, []);

  // On the web the page around the app (and the browser's own bar) follows the theme.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.body.style.backgroundColor = theme.background;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.background);
    document.documentElement.lang = settings.language;
  }, [theme.background, settings.language]);

  const handleExit = useCallback(async () => {
    // The game screen has saved before leaving; the menu shows what is there now.
    setSavedGames(await loadSavedGames());
    setScreen({ name: 'home' });
  }, []);

  const closeHowTo = () => {
    if (!settings.seenHowTo) update({ seenHowTo: true });
    setScreen({ name: 'home' });
  };

  // The computer layout has a navigation bar on every page but the game.
  const wide = useWideLayout();
  const navigate = (page: NavPage) => {
    if (screen.name === 'howto' && !settings.seenHowTo) update({ seenHowTo: true });
    if (page === 'howto') setScreen({ name: 'howto', first: false });
    else if (page === 'settings') setScreen({ name: 'settings' });
    else setScreen({ name: 'home' });
  };
  const nav =
    wide && screen.name !== 'game' ? <NavBar page={screen.name} onNavigate={navigate} /> : null;

  // The browser's back button: the game handles it itself (it saves first).
  const gameBack = useRef<(() => boolean) | null>(null);
  useBrowserBack(screen.name !== 'home', () => {
    if (screen.name === 'game' && gameBack.current) return gameBack.current();
    if (screen.name === 'howto') closeHowTo();
    else setScreen({ name: 'home' });
    return false;
  });

  // A new game (not a continued one) may be preceded by an interstitial ad. `starting` keeps a
  // second tap from starting the game twice while the ad is up.
  const starting = useRef(false);
  const startFresh = useCallback(async (mode: GameMode, difficulty?: DigDifficulty) => {
    if (starting.current) return;
    starting.current = true;
    await maybeShowInterstitial();
    setScreen({ name: 'game', mode, initial: null, difficulty });
    starting.current = false;
  }, []);

  // Dig asks for a difficulty before every fresh game.
  const [pickingDifficulty, setPickingDifficulty] = useState(false);
  const beginFresh = useCallback(
    (mode: GameMode) => {
      if (mode === 'dig') setPickingDifficulty(true);
      else void startFresh(mode);
    },
    [startFresh],
  );

  const handleSelectMode = useCallback(
    (mode: GameMode) => {
      if (savedGames[mode]) setPendingMode(mode);
      else beginFresh(mode);
    },
    [savedGames, beginFresh],
  );

  const pendingSaved = pendingMode ? savedGames[pendingMode] : undefined;

  const continueSaved = () => {
    if (pendingMode && pendingSaved) {
      setScreen({ name: 'game', mode: pendingMode, initial: pendingSaved });
    }
    setPendingMode(null);
  };
  const startOver = () => {
    if (pendingMode) {
      void clearGame(pendingMode);
      setSavedGames((prev) => ({ ...prev, [pendingMode]: undefined }));
      beginFresh(pendingMode);
    }
    setPendingMode(null);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar style="light" />
      {screen.name === 'home' && (
        <HomeScreen
          highScores={highScores}
          savedGames={savedGames}
          onSelectMode={handleSelectMode}
          onOpenSettings={() => setScreen({ name: 'settings' })}
          onOpenHowTo={() => setScreen({ name: 'howto', first: false })}
          nav={nav}
        />
      )}
      {screen.name === 'settings' && (
        <SettingsScreen onBack={() => setScreen({ name: 'home' })} nav={nav} />
      )}
      {screen.name === 'howto' && (
        <HowToPlayScreen
          first={screen.first}
          onClose={closeHowTo}
          nav={nav}
        />
      )}
      {screen.name === 'game' && (
        <GameScreen
          key={screen.mode}
          mode={screen.mode}
          initialState={screen.initial}
          difficulty={screen.difficulty}
          onExit={handleExit}
          backRef={gameBack}
          onScoresChanged={setHighScores}
        />
      )}
      {screen.name === 'home' && pickingDifficulty && (
        <Dialog title={t('dig.pick')} onDismiss={() => setPickingDifficulty(false)}>
          <DialogText>{t('dig.pickText')}</DialogText>
          {DIG_DIFFICULTIES.map((level) => (
            <DialogButton
              key={level}
              label={`${t(`dig.${level}` as StringKey)} · ${DIG_ROWS[level]}`}
              onPress={() => {
                setPickingDifficulty(false);
                void startFresh('dig', level);
              }}
              secondary={level !== 'normal'}
            />
          ))}
          <DialogButton label={t('common.cancel')} onPress={() => setPickingDifficulty(false)} secondary />
        </Dialog>
      )}
      {screen.name === 'home' && pendingMode !== null && pendingSaved && (
        <Dialog title={t(`mode.${pendingMode}.title` as StringKey)} onDismiss={() => setPendingMode(null)}>
          <DialogText>
            {t('home.resumeText', { score: pendingSaved.score, lines: pendingSaved.lines })}
          </DialogText>
          <DialogButton label={t('common.continue')} onPress={continueSaved} />
          <DialogButton label={t('common.startOver')} onPress={startOver} secondary />
          <DialogButton label={t('common.cancel')} onPress={() => setPendingMode(null)} secondary />
        </Dialog>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AppProvider>
          <Root />
        </AppProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
