import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HAS_ADS } from '../ads/hasAds';
import { maybeShowInterstitial } from '../ads/interstitial';
import { watchRewardedAd } from '../ads/rewarded';
import { useApp } from '../app/AppContext';
import Board from '../components/Board';
import ClearToast, { BannerToast } from '../components/ClearToast';
import Controls from '../components/Controls';
import { Dialog, DialogButton, DialogSwitch, DialogText } from '../components/Dialog';
import GestureArea from '../components/GestureArea';
import SwapIcon from '../components/SwapIcon';
import { NextPanel, SIDE_PANEL_WIDTH, StatsPanel } from '../components/SidePanels';
import ScoreBoard from '../components/ScoreBoard';
import ThemeBackground from '../components/ThemeBackground';
import type { ThemeColors } from '../constants/colors';
import { PARTY_SLOW_MS, type DigDifficulty, type GameMode } from '../constants/modes';
import type { StringKey } from '../i18n/strings';
import { BOARD_COLS, BOARD_ROWS } from '../constants/tetrominos';
import { HAS_KEYBOARD, useGameKeys } from '../hooks/useGameKeys';
import { useWideLayout } from '../hooks/useWideLayout';
import { canRevive, upcoming, useTetris, type ClearInfo, type GameState } from '../hooks/useTetris';
import { formatTime } from '../utils/format';
import { clearGame, isPristine, saveGame } from '../utils/saves';
import {
  blastHaptic,
  holdHaptic,
  dropHaptic,
  finishHaptic,
  gameOverHaptic,
  lineClearHaptic,
} from '../utils/haptics';
import HowToPlayScreen from './HowToPlayScreen';
import { pauseMusic, playSound, startMusic } from '../utils/sound';
import { saveResult, type HighScores } from '../utils/storage';

interface GameScreenProps {
  mode: GameMode;
  /** A saved game to continue (it opens paused), or null for a fresh game. */
  initialState: GameState | null;
  /** Dig: the difficulty of a fresh game. */
  difficulty?: DigDifficulty;
  onExit: () => void;
  /** Filled with what the browser's back button does; it returns true to stay in the game. */
  backRef: React.RefObject<(() => boolean) | null>;
  onScoresChanged: (scores: HighScores) => void;
}

const SCREEN_PADDING = 12;
const HEADER_HEIGHT = 48;
const SECTION_GAP = 8;
const PANEL_HEIGHT = 168; // buttons mode: status box + button cluster, side by side
const BAR_HEIGHT = 88; // gestures mode: status grid (two rows) under the board
const BOARD_BORDER = 2;
const WIDE_GAP = 28; // computer layout: between the board and the panels beside it

export default function GameScreen({
  mode,
  initialState,
  difficulty,
  onExit,
  backRef,
  onScoresChanged,
}: GameScreenProps) {
  const { theme, t, settings, update } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { controlMode, controlSide } = settings;
  const game = useTetris(mode, initialState, difficulty);
  const { state } = game;
  const { width, height } = useWindowDimensions();
  const [isNewBest, setIsNewBest] = useState(false);
  const savedRef = useRef(false);

  const insets = useSafeAreaInsets();
  const gestures = controlMode === 'gestures';
  // On a computer everything but the board sits beside it.
  const wide = useWideLayout();

  // The board sits at the top; it is as big as the width or the remaining height allows.
  const bottomPad = Math.max(insets.bottom, 12);
  let belowBoard = SECTION_GAP + (gestures ? BAR_HEIGHT : PANEL_HEIGHT);
  if (wide) belowBoard = SECTION_GAP;
  const reservedHeight =
    insets.top + HEADER_HEIGHT + SECTION_GAP + BOARD_BORDER * 2 + belowBoard + bottomPad;
  const availableWidth = width - SCREEN_PADDING * 2 - BOARD_BORDER * 2;
  const availableHeight = height - reservedHeight;
  const cellSize = Math.max(
    12,
    Math.floor(Math.min(availableWidth / BOARD_COLS, availableHeight / BOARD_ROWS, wide ? 52 : 44)),
  );
  const boardWidth = cellSize * BOARD_COLS + BOARD_BORDER * 2;
  const boardHeight = cellSize * BOARD_ROWS + BOARD_BORDER * 2;

  const ended = state.status === 'over' || state.status === 'finished';

  // After a loss the board fills with a haze first; the dialog follows a moment later.
  const [endReady, setEndReady] = useState(false);
  useEffect(() => {
    if (state.status === 'over') {
      const id = setTimeout(() => setEndReady(true), 1000);
      return () => clearTimeout(id);
    }
    setEndReady(state.status === 'finished');
    return undefined;
  }, [state.status]);

  // The pop-up for the latest line clear (it shows once per clear).
  const [toast, setToast] = useState<ClearInfo | null>(null);
  useEffect(() => {
    const clear = state.lastClear;
    if (!clear) {
      setToast(null);
      return undefined;
    }
    setToast(clear);
    const id = setTimeout(() => setToast(null), 1250);
    return () => clearTimeout(id);
  }, [state.lastClear]);

  // Autosave: whenever a piece lands or lines clear, and when the game pauses (that includes
  // going to the background). A finished or still-untouched game leaves no save behind.
  const latest = useRef(state);
  latest.current = state;
  const persist = useCallback(async () => {
    const s = latest.current;
    if (s.status === 'over' || s.status === 'finished' || isPristine(s)) {
      await clearGame(s.mode);
    } else {
      await saveGame(s);
    }
  }, []);
  useEffect(() => {
    void persist();
  }, [state.grid, state.status, persist]);

  // A continued game opens paused; a short countdown replaces a second "continue?" prompt.
  const [countdown, setCountdown] = useState<number | null>(initialState ? 3 : null);
  const { togglePause } = game;
  useEffect(() => {
    if (countdown === null) return undefined;
    const id = setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1);
        return;
      }
      setCountdown(null);
      // Do not start the game behind the player's back if the app went to the background.
      if (AppState.currentState === 'active' && latest.current.status === 'paused') {
        playSound('go');
        togglePause();
      }
    }, 700);
    return () => clearTimeout(id);
  }, [countdown, togglePause]);

  // Leaving a game that is still going counts what was scored so far toward the best score
  // (Sprint only counts a finished run).
  const exitToMenu = async () => {
    const s = latest.current;
    const unfinished = s.status !== 'over' && s.status !== 'finished';
    if (unfinished && mode !== 'sprint' && mode !== 'dig' && s.score > 0) {
      const { scores, isNewBest: best } = await saveResult({
        mode,
        score: s.score,
        lines: s.lines,
        timeMs: s.elapsedMs,
        completed: false,
      });
      if (best) onScoresChanged(scores);
    }
    await persist();
    onExit();
  };

  const [showHowTo, setShowHowTo] = useState(false);
  useEffect(() => {
    backRef.current = () => {
      if (showHowTo) {
        setShowHowTo(false);
        return true;
      }
      void exitToMenu();
      return false;
    };
    return () => {
      backRef.current = null;
    };
  });

  // Haptics: rows cleared (scaled by how many) and the end of the game.
  const clearingRows = state.clearingRows;
  useEffect(() => {
    if (clearingRows.length > 0) lineClearHaptic(clearingRows.length);
  }, [clearingRows]);
  useEffect(() => {
    if (state.status === 'over') gameOverHaptic();
    else if (state.status === 'finished') finishHaptic();
  }, [state.status]);

  // A hard drop of at least a couple of rows gets a solid thud.
  const { hardDrop: engineHardDrop, ghostRow } = game;
  const droppedRef = useRef(false);
  const hardDrop = () => {
    if (state.piece && ghostRow !== null && ghostRow - state.piece.row >= 2) {
      dropHaptic();
      playSound('drop');
      droppedRef.current = true; // the landing is already voiced by the drop sound
    }
    engineHardDrop();
  };

  // Sounds for what happens on the board. Rows clearing, a piece landing, a new level, the end.
  useEffect(() => {
    if (clearingRows.length > 0) {
      playSound(`clear${Math.min(clearingRows.length, 4)}` as 'clear1');
    }
  }, [clearingRows]);

  const prevGrid = useRef(state.grid);
  const prevClearing = useRef(false);
  useEffect(() => {
    const filled = (g: typeof state.grid) => g.reduce((n, row) => n + row.filter(Boolean).length, 0);
    const grew = filled(state.grid) > filled(prevGrid.current);
    prevGrid.current = state.grid;
    const wasClearing = prevClearing.current;
    prevClearing.current = state.clearingRows.length > 0;
    if (!grew || wasClearing || state.clearingRows.length > 0) return;
    if (droppedRef.current) droppedRef.current = false;
    else playSound('land');
  }, [state.grid, state.clearingRows]);

  // Party: a banner (and a sound) when a bomb is earned or the slow-down starts, and the blast.
  const [powerBanner, setPowerBanner] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    const clear = state.lastClear;
    if (!clear || (!clear.bomb && !clear.slow)) return undefined;
    const text = [clear.bomb ? t('toast.bomb') : null, clear.slow ? t('toast.slow') : null]
      .filter(Boolean)
      .join(' · ');
    if (clear.bomb) playSound('bomb');
    else playSound('slow');
    setPowerBanner({ id: clear.id, text });
    const id = setTimeout(() => setPowerBanner(null), 1600);
    return () => clearTimeout(id);
  }, [state.lastClear, t]);
  useEffect(() => {
    if (!state.lastBlast) return;
    playSound('boom');
    blastHaptic();
  }, [state.lastBlast]);

  // Level-up: a wave of light on the board, a banner and a sound.
  const prevLevel = useRef(state.level);
  const [levelWave, setLevelWave] = useState(0);
  const [levelBanner, setLevelBanner] = useState<number | null>(null);
  useEffect(() => {
    if (state.level > prevLevel.current) {
      playSound('levelUp');
      setLevelWave((n) => n + 1);
      setLevelBanner(state.level);
      const id = setTimeout(() => setLevelBanner(null), 1600);
      prevLevel.current = state.level;
      return () => clearTimeout(id);
    }
    prevLevel.current = state.level;
    return undefined;
  }, [state.level]);

  useEffect(() => {
    if (state.status === 'over') playSound('gameOver');
    else if (state.status === 'finished') playSound('finished');
  }, [state.status]);

  useEffect(() => {
    if (countdown !== null) playSound('tick');
  }, [countdown]);

  // Music runs while the game does, and rests while it is paused or over.
  useEffect(() => {
    if (settings.music && state.status === 'playing') startMusic();
    else pauseMusic();
  }, [settings.music, state.status]);
  useEffect(() => pauseMusic, []);

  // Held-down drops (the gesture and the ▼ button) speed up as they go; landing locks the piece
  // at once (the caller stops dropping until the next press).
  const heldDrop = (rows: number) => {
    const landed = game.fastDrop(rows);
    if (landed) dropHaptic();
    return landed;
  };

  const moveLeft = () => {
    game.moveLeft();
    playSound('move');
  };
  const moveRight = () => {
    game.moveRight();
    playSound('move');
  };
  const rotate = () => {
    game.rotateCW();
    playSound('rotate');
  };
  const rotateBack = () => {
    game.rotateCCW();
    playSound('rotate');
  };
  const holdPiece = () => {
    game.hold();
    playSound('hold');
  };

  // Persist the result exactly once per game.
  useEffect(() => {
    if (!ended) {
      savedRef.current = false;
      return;
    }
    if (savedRef.current) return;
    savedRef.current = true;
    void saveResult({
      mode,
      score: state.score,
      lines: state.lines,
      timeMs: state.elapsedMs,
      completed: state.status === 'finished',
      difficulty: state.difficulty,
    }).then(({ scores, isNewBest: best }) => {
      setIsNewBest(best);
      onScoresChanged(scores);
    });
  }, [ended, mode, state.score, state.lines, state.elapsedMs, state.status, onScoresChanged]);

  const modeTitle = t(`mode.${mode}.title` as StringKey);
  const paused = state.status === 'paused';
  const showPauseDialog = paused && countdown === null;

  let endTitle = t('game.over');
  if (state.status === 'finished') {
    endTitle = mode === 'ultra' ? t('game.timeUp') : t('game.finished');
  }

  const restart = () => {
    setIsNewBest(false);
    setAdMessage(null);
    game.restart();
  };

  // "Play again" after a game: the new game may be preceded by an interstitial ad.
  const [startingAgain, setStartingAgain] = useState(false);
  const playAgain = async () => {
    if (startingAgain) return;
    setStartingAgain(true);
    await maybeShowInterstitial();
    setStartingAgain(false);
    restart();
  };

  // Rewarded ad: one continue per game. The top half of the board is cleared, then 3-2-1.
  const [adBusy, setAdBusy] = useState(false);
  const [adMessage, setAdMessage] = useState<string | null>(null);
  const offerRevive = state.status === 'over' && canRevive(state);
  const watchAd = async () => {
    if (adBusy) return;
    setAdBusy(true);
    setAdMessage(null);
    const result = await watchRewardedAd();
    setAdBusy(false);
    if (result === 'rewarded') {
      setIsNewBest(false);
      game.revive();
      setCountdown(3);
    } else if (result === 'unavailable') {
      setAdMessage(t('game.adUnavailable'));
    }
  };

  // Keyboard (web only).
  useGameKeys(
    {
      left: moveLeft,
      right: moveRight,
      down: heldDrop,
      rotate,
      rotateBack,
      hardDrop,
      hold: holdPiece,
      togglePause: game.togglePause,
    },
    {
      playing: state.status === 'playing',
      canPause: !ended && countdown === null && !showHowTo,
    },
  );

  const board = (
    <Board
      grid={state.grid}
      piece={state.piece}
      ghostRow={game.ghostRow}
      cellSize={cellSize}
      clearingRows={clearingRows}
      gameOver={state.status === 'over'}
      lock={state.lastLock}
      levelWave={levelWave}
      blast={state.lastBlast}
      slowFraction={mode === 'party' ? Math.min(1, state.slowMsLeft / PARTY_SLOW_MS) : 0}
    />
  );

  const gameStatus = {
    mode,
    score: state.score,
    lines: state.lines,
    level: state.level,
    elapsedMs: state.elapsedMs,
    upcoming: upcoming(state),
    held: state.held,
    junkRows: mode === 'dig' ? state.grid.filter((row) => row.includes('G')).length : null,
    holdUsed: state.holdUsed,
  };
  const status = (layout: 'wide' | 'box', boxHeight: number) => (
    <ScoreBoard {...gameStatus} onHold={holdPiece} layout={layout} height={boxHeight} />
  );

  const buttonsOnRight = controlSide === 'right';
  const controls = (
    <View style={wide ? undefined : styles.panelHalf}>
      <Controls
        onLeft={moveLeft}
        onRight={moveRight}
        onSoftDrop={heldDrop}
        onRotate={rotate}
        height={PANEL_HEIGHT}
      />
    </View>
  );
  const statusBox = <View style={styles.panelHalf}>{status('box', PANEL_HEIGHT)}</View>;

  const touch = {
    cellSize,
    onLeft: moveLeft,
    onRight: moveRight,
    onHoldDrop: heldDrop,
    onTap: rotate,
    onFlick: hardDrop,
    onHoldStart: holdHaptic,
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ThemeBackground />
      <View
        style={[
          styles.header,
          wide && [styles.headerWide, { width: boardWidth + (SIDE_PANEL_WIDTH + WIDE_GAP) * 2 }],
        ]}
      >
        <View style={[styles.headerSide, styles.headerLeft]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('game.menu')}
            onPress={() => void exitToMenu()}
            style={styles.headerButton}
          >
            <Text style={styles.headerButtonText}>{t('game.menu')}</Text>
          </Pressable>
        </View>
        <Text style={styles.headerTitle}>{modeTitle}</Text>
        <View style={[styles.headerSide, styles.headerRight]}>
          {!gestures && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('game.swapSide')}
              onPress={() => update({ controlSide: buttonsOnRight ? 'left' : 'right' })}
              hitSlop={8}
              style={({ pressed }) => [styles.swapButton, pressed && styles.swapButtonPressed]}
            >
              {({ pressed }) => (
                <SwapIcon color={pressed ? theme.textPrimary : theme.textSecondary} />
              )}
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={paused ? t('game.resume') : t('game.pause')}
            onPress={game.togglePause}
            disabled={ended || countdown !== null}
            style={styles.headerButton}
          >
            <Text style={styles.headerButtonText}>{paused ? t('game.resume') : t('game.pause')}</Text>
          </Pressable>
        </View>
      </View>

      {wide ? (
        <View style={styles.wideRow}>
          <StatsPanel status={gameStatus} onHold={holdPiece}>
            {!gestures && !buttonsOnRight && controls}
          </StatsPanel>
          {gestures ? (
            <View style={{ width: boardWidth, height: boardHeight }}>
              <GestureArea {...touch}>{board}</GestureArea>
            </View>
          ) : (
            board
          )}
          <NextPanel status={gameStatus} showKeys={HAS_KEYBOARD && gestures}>
            {!gestures && buttonsOnRight && controls}
          </NextPanel>
        </View>
      ) : gestures ? (
        // Buttonless: everything below the header is the touch surface.
        <GestureArea
          {...touch}
          style={styles.playfield}
        >
          {board}
          <View style={styles.barWrap}>{status('wide', BAR_HEIGHT)}</View>
        </GestureArea>
      ) : (
        <>
          <View style={styles.playfield}>{board}</View>
          <View style={[styles.panel, { paddingBottom: bottomPad }]}>
            {buttonsOnRight ? (
              <>
                {statusBox}
                {controls}
              </>
            ) : (
              <>
                {controls}
                {statusBox}
              </>
            )}
          </View>
        </>
      )}

      {toast && (
        <View
          pointerEvents="none"
          style={[
            styles.toastWrap,
            { top: insets.top + HEADER_HEIGHT + SECTION_GAP + boardHeight * 0.3 },
          ]}
        >
          <ClearToast key={toast.id} info={toast} />
        </View>
      )}

      {levelBanner !== null && (
        <View
          pointerEvents="none"
          style={[
            styles.toastWrap,
            { top: insets.top + HEADER_HEIGHT + SECTION_GAP + boardHeight * 0.58 },
          ]}
        >
          <BannerToast key={levelBanner} text={t('toast.level', { n: levelBanner })} />
        </View>
      )}

      {powerBanner && (
        <View
          pointerEvents="none"
          style={[
            styles.toastWrap,
            { top: insets.top + HEADER_HEIGHT + SECTION_GAP + boardHeight * 0.76 },
          ]}
        >
          <BannerToast key={powerBanner.id} text={powerBanner.text} />
        </View>
      )}

      {countdown !== null && (
        <View style={styles.countdownOverlay} pointerEvents="none">
          <Text style={styles.countdownText}>{countdown}</Text>
        </View>
      )}

      {showHowTo && (
        <View style={StyleSheet.absoluteFill}>
          <HowToPlayScreen onClose={() => setShowHowTo(false)} />
        </View>
      )}

      {(showPauseDialog || (ended && endReady)) && !showHowTo && (
        <Dialog title={showPauseDialog ? t('game.paused') : endTitle}>
          {ended && (
            <View style={styles.summary}>
              <Text style={styles.summaryLine}>{t('game.score', { value: state.score })}</Text>
              <Text style={styles.summaryLine}>{t('game.lines', { value: state.lines })}</Text>
              <Text style={styles.summaryLine}>{t('game.time', { value: formatTime(state.elapsedMs) })}</Text>
              {isNewBest && <Text style={styles.newBest}>{t('game.newBest')}</Text>}
            </View>
          )}
          {offerRevive && (
            <DialogButton
              label={!HAS_ADS ? t('game.continueOnce') : adBusy ? t('game.adLoading') : t('game.watchAd')}
              onPress={() => void watchAd()}
            />
          )}
          {adMessage !== null && <DialogText>{adMessage}</DialogText>}
          {showPauseDialog && (
            <>
              <DialogSwitch
                label={t('game.sound')}
                value={settings.sound}
                onChange={(sound) => update({ sound })}
              />
              <DialogSwitch
                label={t('game.music')}
                value={settings.music}
                onChange={(music) => update({ music })}
              />
            </>
          )}
          {showPauseDialog ? (
            <DialogButton label={t('common.continue')} onPress={game.togglePause} />
          ) : (
            <DialogButton
              label={t('game.playAgain')}
              onPress={() => void playAgain()}
              secondary={offerRevive}
            />
          )}
          {showPauseDialog && <DialogButton label={t('game.restart')} onPress={restart} secondary />}
          {showPauseDialog && (
            <DialogButton label={t('game.howTo')} onPress={() => setShowHowTo(true)} secondary />
          )}
          <DialogButton label={t('game.mainMenu')} onPress={() => void exitToMenu()} secondary />
        </Dialog>
      )}
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  header: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
  },
  headerWide: { alignSelf: 'center', paddingHorizontal: 0 },
  wideRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: WIDE_GAP,
    paddingTop: SECTION_GAP,
  },
  headerSide: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  headerLeft: { justifyContent: 'flex-start' },
  headerRight: { justifyContent: 'flex-end', gap: 4 },
  headerTitle: { color: c.textPrimary, fontSize: 16, fontWeight: '700', letterSpacing: 2 },
  headerButton: { paddingVertical: 8, paddingHorizontal: 6 },
  headerButtonText: { color: c.textSecondary, fontSize: 14, fontWeight: '600' },
  swapButton: {
    width: 34,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapButtonPressed: { backgroundColor: c.border, borderColor: c.textSecondary },
  playfield: {
    flex: 1,
    alignItems: 'center',
    paddingTop: SECTION_GAP,
  },
  barWrap: { alignSelf: 'stretch', marginTop: SECTION_GAP, paddingHorizontal: SCREEN_PADDING },
  toastWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  panel: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: SECTION_GAP,
    paddingHorizontal: SCREEN_PADDING,
  },
  panelHalf: { flex: 1 },
  countdownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(26, 20, 22, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: { color: c.textPrimary, fontSize: 96, fontWeight: '800' },
  summary: { alignItems: 'center', gap: 4, marginBottom: 8 },
  summaryLine: { color: c.textSecondary, fontSize: 16 },
  newBest: { color: c.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 4 },
});
