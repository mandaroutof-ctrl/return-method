import { Platform } from 'react-native';
import Svg, { Path, Circle as SvgCircle, Rect } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

export type IconName =
  | 'today'
  | 'learn'
  | 'eat'
  | 'coach'
  | 'progress'
  | 'return'
  | 'plate'
  | 'log'
  | 'craving'
  | 'restaurant'
  | 'check'
  | 'chevronRight'
  | 'chevronLeft'
  | 'send'
  | 'clock'
  | 'target'
  | 'flame'
  | 'heart'
  | 'star'
  | 'lock'
  | 'play'
  | 'book'
  | 'compass'
  | 'trending'
  | 'calendar'
  | 'weight'
  | 'shield'
  | 'plus'
  | 'minus'
  | 'settings'
  | 'download'
  | 'trash'
  | 'activity'
  | 'info'
  | 'close'
  | 'moon'
  | 'search'
  | 'share'
  | 'chevronUp'
  | 'chevronDown'
  | 'microphone'
  | 'droplet'
  | 'fist'
  | 'barcode'
  | 'camera';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 24, color }: IconProps) {
  const { colors } = useTheme();
  const resolvedColor = color ?? colors.textPrimary;

  const iconPaths: Record<IconName, React.ReactNode> = {
    today: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M12 6v6l4 2" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    learn: (
      <>
        <Path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
        <Path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
      </>
    ),
    eat: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M12 2a10 10 0 0 1 0 20" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M8 8v2M16 8v2M8 14h8" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    coach: (
      <>
        <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
        <Path d="M8 10h.01M12 10h.01M16 10h.01" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    progress: (
      <>
        <Path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    return: (
      <>
        <Path d="M3 12a9 9 0 1 0 9-9" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" />
        <Path d="M3 3v9h9" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    plate: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <SvgCircle cx="12" cy="12" r="6" stroke={resolvedColor} strokeWidth="1.5" fill="none" />
        <SvgCircle cx="12" cy="12" r="2" fill={resolvedColor} />
      </>
    ),
    log: (
      <>
        <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
        <Path d="M14 2v6h6M8 13h8M8 17h8M8 9h2" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    craving: (
      <>
        <Path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
        <Path d="M6 1v3M10 1v3M14 1v3" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    restaurant: (
      <>
        <Path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    check: (
      <Path d="M20 6L9 17l-5-5" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    chevronRight: (
      <Path d="M9 18l6-6-6-6" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    chevronLeft: (
      <Path d="M15 18l-6-6 6-6" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    chevronUp: (
      <Path d="M18 15l-6-6-6 6" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    chevronDown: (
      <Path d="M6 9l6 6 6-6" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    microphone: (
      <>
        <Rect x="9" y="2" width="6" height="11" rx="3" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M19 10a7 7 0 01-14 0" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" />
        <Path d="M12 19v3M8 22h8" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    send: (
      <Path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    clock: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M12 6v6l4 2" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    target: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <SvgCircle cx="12" cy="12" r="6" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <SvgCircle cx="12" cy="12" r="2" stroke={resolvedColor} strokeWidth="2" fill="none" />
      </>
    ),
    flame: (
      <Path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
    ),
    heart: (
      <Path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
    ),
    star: (
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
    ),
    lock: (
      <>
        <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    ),
    play: (
      <Path d="M5 3l14 9-14 9V3z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
    ),
    book: (
      <>
        <Path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
        <Path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
      </>
    ),
    compass: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
      </>
    ),
    trending: (
      <Path d="M23 6l-9.5 9.5-5-5L1 18" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    calendar: (
      <>
        <Rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M16 2v4M8 2v4M3 10h18" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    weight: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M12 6v2M8 12h8" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
        <Path d="M12 8l4 6H8l4-6z" stroke={resolvedColor} strokeWidth="1.5" fill="none" strokeLinejoin="round" />
      </>
    ),
    shield: (
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
    ),
    plus: (
      <Path d="M12 5v14M5 12h14" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
    ),
    minus: (
      <Path d="M5 12h14" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
    ),
    settings: (
      <>
        <SvgCircle cx="12" cy="12" r="3" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
      </>
    ),
    download: (
      <>
        <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M7 10l5 5 5-5M12 15V3" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    trash: (
      <>
        <Path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    activity: (
      <>
        <Path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    info: (
      <>
        <SvgCircle cx="12" cy="12" r="10" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M12 16v-4M12 8h.01" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    close: (
      <Path d="M18 6L6 18M6 6l12 12" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    ),
    moon: (
      <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    search: (
      <>
        <SvgCircle cx="11" cy="11" r="8" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M21 21l-4.35-4.35" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    share: (
      <>
        <SvgCircle cx="18" cy="5" r="3" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <SvgCircle cx="6" cy="12" r="3" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <SvgCircle cx="18" cy="19" r="3" stroke={resolvedColor} strokeWidth="2" fill="none" />
        <Path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" stroke={resolvedColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    droplet: (
      <Path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
    ),
    fist: (
      <>
        <Path d="M6 12V9a2 2 0 014 0v1m0-1a2 2 0 014 0v1m0-1a2 2 0 014 0v3a7 7 0 01-7 7H9a4 4 0 01-4-4v-2a2 2 0 012-2h.5" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    barcode: (
      <>
        <Rect x="2" y="4" width="3" height="16" rx="0.5" fill={resolvedColor} />
        <Rect x="7" y="4" width="1.5" height="16" rx="0.5" fill={resolvedColor} />
        <Rect x="10" y="4" width="3" height="16" rx="0.5" fill={resolvedColor} />
        <Rect x="15" y="4" width="1.5" height="16" rx="0.5" fill={resolvedColor} />
        <Rect x="18.5" y="4" width="3.5" height="16" rx="0.5" fill={resolvedColor} />
      </>
    ),
    camera: (
      <>
        <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke={resolvedColor} strokeWidth="2" fill="none" strokeLinejoin="round" />
        <SvgCircle cx="12" cy="13" r="4" stroke={resolvedColor} strokeWidth="2" fill="none" />
      </>
    ),
  };

  const nativeA11yProps = Platform.OS !== 'web'
    ? { accessibilityElementsHidden: true, importantForAccessibility: 'no' as const }
    : { 'aria-hidden': true };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...nativeA11yProps}
    >
      {iconPaths[name]}
    </Svg>
  );
}
