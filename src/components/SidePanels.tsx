import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../app/AppContext';
import type { ThemeColors } from '../constants/colors';
import type { StringKey } from '../i18n/strings';
import { gameStats, Pieces, type GameStatus } from './ScoreBoard';

/** The width of the panels on either side of the board in the computer layout. */
export const SIDE_PANEL_WIDTH = 220;

const KEY_ROWS: { keys: string[]; label: StringKey }[] = [
  { keys: ['←', '→'], label: 'keys.move' },
  { keys: ['↑'], label: 'keys.rotate' },
  { keys: ['↓'], label: 'keys.down' },
  { keys: ['Space'], label: 'keys.drop' },
  { keys: ['C'], label: 'keys.hold' },
  { keys: ['P'], label: 'keys.pause' },
];

/** Left of the board: the held piece and the numbers. */
export function StatsPanel({
  status,
  onHold,
  children,
}: {
  status: GameStatus;
  onHold: () => void;
  children?: React.ReactNode;
}) {
  const { theme, t } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const stats = gameStats(status, t);
  const stat = (label: string, value: string, big = false) => (
    <View style={[styles.tile, styles.grow]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, big && styles.valueBig]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );

  return (
    <View style={styles.panel}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('a11y.hold')}
        onPress={onHold}
        style={styles.tile}
      >
        <Text style={styles.label}>{t('stat.hold')}</Text>
        <Pieces types={[status.held]} cell={20} dimmed={status.holdUsed} />
      </Pressable>
      <View style={styles.row}>{stat(t('stat.score'), String(status.score), true)}</View>
      <View style={styles.row}>
        {stat(stats.linesLabel, stats.linesValue)}
        {stats.hasLevel && stat(t('stat.level'), String(status.level))}
      </View>
      <View style={styles.row}>{stat(stats.timeLabel, stats.timeValue)}</View>
      {children}
    </View>
  );
}

/** Right of the board: what comes next and, with a keyboard, what the keys do. */
export function NextPanel({
  status,
  showKeys,
  children,
}: {
  status: GameStatus;
  showKeys: boolean;
  children?: React.ReactNode;
}) {
  const { theme, t } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={styles.panel}>
      <View style={styles.tile} accessibilityLabel={t('game.nextLabel')}>
        <Text style={styles.label}>{t('stat.next')}</Text>
        <Pieces types={status.upcoming} cell={20} vertical />
      </View>
      {showKeys && (
        <View style={styles.keys}>
          {KEY_ROWS.map(({ keys, label }) => (
            <View key={label} style={styles.keyRow}>
              <View style={styles.keyCaps}>
                {keys.map((key) => (
                  <Text key={key} style={styles.keyCap}>
                    {key === 'Space' ? t('keys.space') : key}
                  </Text>
                ))}
              </View>
              <Text style={styles.keyLabel}>{t(label)}</Text>
            </View>
          ))}
        </View>
      )}
      {children}
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    panel: { width: SIDE_PANEL_WIDTH, gap: 10 },
    row: { flexDirection: 'row', gap: 10 },
    grow: { flex: 1 },
    tile: {
      backgroundColor: c.boardBg,
      borderColor: c.border,
      borderWidth: 2,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      gap: 8,
    },
    label: { color: c.textSecondary, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
    value: {
      color: c.textPrimary,
      fontSize: 20,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    valueBig: { fontSize: 30, fontWeight: '800' },
    keys: { gap: 7, paddingHorizontal: 4, paddingTop: 6 },
    keyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    keyCaps: { flexDirection: 'row', gap: 4, width: 66 },
    keyCap: {
      minWidth: 26,
      paddingHorizontal: 6,
      color: c.textPrimary,
      backgroundColor: c.boardBg,
      borderColor: c.border,
      borderWidth: 1,
      borderBottomWidth: 3,
      borderRadius: 5,
      textAlign: 'center',
      fontSize: 12,
      lineHeight: 19,
      fontWeight: '700',
    },
    keyLabel: { flex: 1, color: c.textSecondary, fontSize: 13 },
  });
