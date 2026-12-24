import { useWindowDimensions } from 'react-native';

/** Keep in step with the media query in public/index.html. */
const MIN_WIDTH = 900;
const MIN_HEIGHT = 540;

/** Whether the window is big enough for the computer layout instead of the phone one. */
export function useWideLayout(): boolean {
  const { width, height } = useWindowDimensions();
  return width >= MIN_WIDTH && height >= MIN_HEIGHT;
}
