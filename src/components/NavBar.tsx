import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../app/AppContext';
import type { ThemeColors } from '../constants/colors';
import { LANGUAGES } from '../i18n/strings';

export type NavPage = 'home' | 'howto' | 'settings';

/** The bar at the top of every page of the computer layout, except during a game. */
export default function NavBar({
  page,
  onNavigate,
}: {
  page: NavPage;
  onNavigate: (page: NavPage) => void;
}) {
  const { theme, t, settings, update } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const links: { page: NavPage; label: string }[] = [
    { page: 'home', label: t('nav.play') },
    { page: 'howto', label: t('home.howTo') },
    { page: 'settings', label: t('home.settings') },
  ];

  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Rosablock"
          onPress={() => onNavigate('home')}
        >
          <Text style={styles.logo}>ROSABLOCK</Text>
        </Pressable>
        <View style={styles.links}>
          {links.map((link) => (
            <Pressable
              key={link.page}
              accessibilityRole="button"
              accessibilityState={{ selected: link.page === page }}
              onPress={() => onNavigate(link.page)}
              style={[styles.link, link.page === page && styles.linkActive]}
            >
              <Text style={[styles.linkText, link.page === page && styles.linkTextActive]}>
                {link.label}
              </Text>
            </Pressable>
          ))}
          <View style={styles.languages}>
            {LANGUAGES.map((id) => (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected: id === settings.language }}
                onPress={() => update({ language: id })}
                style={[styles.language, id === settings.language && styles.languageActive]}
              >
                <Text
                  style={[
                    styles.languageText,
                    id === settings.language && styles.languageTextActive,
                  ]}
                >
                  {id.toUpperCase()}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    bar: {
      height: 68,
      alignItems: 'center',
      paddingHorizontal: 32,
      backgroundColor: c.background,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    inner: {
      flex: 1,
      width: '100%',
      maxWidth: 1120,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    logo: { color: c.textPrimary, fontSize: 22, fontWeight: '800', letterSpacing: 4 },
    links: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    link: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 8 },
    linkActive: { backgroundColor: c.boardBg },
    linkText: { color: c.textSecondary, fontSize: 15, fontWeight: '600' },
    linkTextActive: { color: c.textPrimary },
    languages: {
      flexDirection: 'row',
      marginLeft: 14,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 8,
      overflow: 'hidden',
    },
    language: { paddingVertical: 7, paddingHorizontal: 10 },
    languageActive: { backgroundColor: c.border },
    languageText: { color: c.textSecondary, fontSize: 12, fontWeight: '700' },
    languageTextActive: { color: c.textPrimary },
  });
