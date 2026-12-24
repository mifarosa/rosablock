import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { privacyOptionsRequired, showPrivacyOptions } from '../ads/rewarded';
import { useApp } from '../app/AppContext';
import Segment from '../components/Segment';
import ThemeBackground from '../components/ThemeBackground';
import { THEMES, THEME_IDS, type ThemeColors } from '../constants/colors';
import { PRIVACY_URL, SUPPORT_URL } from '../constants/links';
import { HAPTICS_AVAILABLE } from '../utils/haptics';
import { LANGUAGES, type StringKey } from '../i18n/strings';

interface SettingsScreenProps {
  onBack: () => void;
  /** The navigation bar of the computer layout; null on phones. */
  nav: React.ReactNode;
}

const LANGUAGE_NAMES = { tr: 'Türkçe', en: 'English' } as const;
const SWATCH_PIECES = ['I', 'T', 'S', 'Z'] as const;

export default function SettingsScreen({ onBack, nav }: SettingsScreenProps) {
  const { theme, t, settings, update } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const insets = useSafeAreaInsets();

  // Where the law requires it, the player can reopen the ad consent choices here.
  const [showAdPrivacy, setShowAdPrivacy] = useState(false);
  useEffect(() => {
    let alive = true;
    void privacyOptionsRequired().then((required) => {
      if (alive) setShowAdPrivacy(required);
    });
    return () => {
      alive = false;
    };
  }, []);

  const onOff = [
    { value: true, label: t('settings.on') },
    { value: false, label: t('settings.off') },
  ];

  const look = (
    <>
      <Text style={styles.section}>{t('settings.language')}</Text>
      <Segment
        options={LANGUAGES.map((id) => ({ value: id, label: LANGUAGE_NAMES[id] }))}
        value={settings.language}
        onChange={(language) => update({ language })}
      />

      <Text style={styles.section}>{t('settings.theme')}</Text>
      <View style={styles.themes}>
        {THEME_IDS.map((id) => {
          const colors = THEMES[id];
          const active = id === settings.theme;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => update({ theme: id })}
              style={[
                styles.themeCard,
                { backgroundColor: colors.background },
                active && styles.themeCardActive,
              ]}
            >
              <View style={styles.swatchRow}>
                {SWATCH_PIECES.map((piece) => (
                  <View
                    key={piece}
                    style={[styles.swatch, { backgroundColor: colors.pieces[piece] }]}
                  />
                ))}
              </View>
              <Text style={[styles.themeName, { color: colors.textPrimary }]}>
                {t(`theme.${id}` as StringKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.section}>{t('settings.colorblind')}</Text>
      <Segment
        options={onOff}
        value={settings.colorblind}
        onChange={(colorblind) => update({ colorblind })}
      />
      <Text style={styles.hint}>{t('settings.colorblindHint')}</Text>
    </>
  );
  const play = (
    <>
      <Text style={styles.section}>{t('settings.controls')}</Text>
      <Segment
        options={[
          { value: 'gestures' as const, label: t('settings.controls.gestures') },
          { value: 'buttons' as const, label: t('settings.controls.buttons') },
        ]}
        value={settings.controlMode}
        onChange={(controlMode) => update({ controlMode })}
      />
      <Text style={styles.hint}>
        {settings.controlMode === 'gestures'
          ? t('settings.controls.gesturesHint')
          : t('settings.controls.buttonsHint')}
      </Text>

      {HAPTICS_AVAILABLE && (
        <>
          <Text style={styles.section}>{t('settings.haptics')}</Text>
          <Segment
            options={onOff}
            value={settings.haptics}
            onChange={(haptics) => update({ haptics })}
          />
        </>
      )}

      <Text style={styles.section}>{t('settings.sound')}</Text>
      <Segment options={onOff} value={settings.sound} onChange={(sound) => update({ sound })} />

      <Text style={styles.section}>{t('settings.music')}</Text>
      <Segment options={onOff} value={settings.music} onChange={(music) => update({ music })} />

      <Text style={styles.section}>{t('settings.privacy')}</Text>
      <Pressable
        accessibilityRole="link"
        onPress={() => void Linking.openURL(PRIVACY_URL).catch(() => {})}
        style={styles.linkButton}
      >
        <Text style={styles.linkText}>{t('settings.privacyButton')}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        onPress={() => void Linking.openURL(SUPPORT_URL).catch(() => {})}
        style={[styles.linkButton, styles.linkSpacing]}
      >
        <Text style={styles.linkText}>{t('settings.supportButton')}</Text>
      </Pressable>

      {showAdPrivacy && (
        <>
          <Text style={styles.section}>{t('settings.adPrivacy')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void showPrivacyOptions()}
            style={styles.linkButton}
          >
            <Text style={styles.linkText}>{t('settings.adPrivacyButton')}</Text>
          </Pressable>
        </>
      )}
    </>
  );

  if (nav) {
    return (
      <View style={styles.root}>
        <ThemeBackground />
        {nav}
        <ScrollView contentContainerStyle={styles.widePage}>
          <Text style={styles.wideTitle}>{t('settings.title')}</Text>
          <View style={styles.wideColumns}>
            <View style={styles.wideColumn}>{look}</View>
            <View style={styles.wideColumn}>{play}</View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ThemeBackground />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={onBack}
          hitSlop={10}
          style={styles.headerSide}
        >
          <Text style={styles.back}>{t('common.back')}</Text>
        </Pressable>
        <Text style={styles.title}>{t('settings.title')}</Text>
        <View style={styles.headerSide} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        {look}
        {play}
      </ScrollView>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.background },
    header: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
    headerSide: { flex: 1 },
    back: { color: c.textSecondary, fontSize: 15, fontWeight: '600' },
    title: { color: c.textPrimary, fontSize: 18, fontWeight: '700', letterSpacing: 2 },
    content: { paddingHorizontal: 20, paddingTop: 4 },
    // The computer layout: two columns under the navigation bar.
    widePage: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 32, paddingBottom: 40 },
    wideTitle: {
      width: '100%',
      maxWidth: 960,
      color: c.textPrimary,
      fontSize: 30,
      fontWeight: '800',
    },
    wideColumns: { flexDirection: 'row', gap: 40, width: '100%', maxWidth: 960 },
    wideColumn: { flex: 1 },
    section: {
      color: c.textSecondary,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 2,
      marginTop: 24,
      marginBottom: 10,
    },
    hint: { color: c.textSecondary, opacity: 0.8, fontSize: 13, marginTop: 8 },
    linkButton: {
      backgroundColor: c.boardBg,
      borderColor: c.border,
      borderWidth: 2,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
    },
    linkSpacing: { marginTop: 8 },
    linkText: { color: c.textPrimary, fontSize: 15, fontWeight: '700' },
    themes: { flexDirection: 'row', gap: 10 },
    themeCard: {
      flex: 1,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: c.border,
      paddingVertical: 14,
      paddingHorizontal: 8,
      alignItems: 'center',
      gap: 10,
    },
    themeCardActive: { borderColor: c.textPrimary },
    swatchRow: { flexDirection: 'row', gap: 3 },
    swatch: { width: 14, height: 14, borderRadius: 3 },
    themeName: { fontSize: 14, fontWeight: '700' },
  });
