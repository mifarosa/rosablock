import React, { memo } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '../app/AppContext';
import { useWideLayout } from '../hooks/useWideLayout';
import { BACKGROUND_HEIGHT, BACKGROUND_WIDTH, backgroundShapes } from '../constants/backgrounds';

/** The theme's vector backdrop; sits behind everything and never takes touches. */
function ThemeBackground() {
  const { theme } = useApp();
  const wide = useWideLayout();
  const shapes = backgroundShapes(theme.id);
  if (shapes.length === 0) return null;

  const paths = shapes.map((shape, i) => (
    <Path
      key={i}
      d={shape.d}
      fill={shape.fill ?? 'none'}
      stroke={shape.stroke}
      strokeWidth={shape.strokeWidth}
      strokeLinecap="round"
      opacity={shape.opacity}
    />
  ));
  const picture = (style: StyleProp<ViewStyle>, width: string, fit: string) => (
    <Svg
      style={style}
      width={width}
      height="100%"
      viewBox={`0 0 ${BACKGROUND_WIDTH} ${BACKGROUND_HEIGHT}`}
      preserveAspectRatio={fit}
      pointerEvents="none"
    >
      {paths}
    </Svg>
  );

  if (!wide) return picture(StyleSheet.absoluteFill, '100%', 'xMidYMid slice');
  // The picture is a tall one: a wide window has it once at each side instead of blown up.
  return (
    <>
      {picture(styles.left, '50%', 'xMinYMid meet')}
      {picture(styles.right, '50%', 'xMaxYMid meet')}
    </>
  );
}

const styles = StyleSheet.create({
  left: { position: 'absolute', top: 0, bottom: 0, left: 0, opacity: 0.6 },
  right: { position: 'absolute', top: 0, bottom: 0, right: 0, opacity: 0.6 },
});

export default memo(ThemeBackground);
