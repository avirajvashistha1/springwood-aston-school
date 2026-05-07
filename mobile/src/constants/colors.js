// Springwood Academy brand colours
// Source: extracted from https://www.springwoodacademy.org/
// TODO: verify exact hex values against the live website before release

export const Colors = {
  // Primary brand
  primary: '#1a3a5c',       // Deep navy blue
  primaryLight: '#2d5f96',
  primaryDark: '#0f2238',

  // Accent
  accent: '#f5a623',        // Gold / amber
  accentLight: '#f7be5c',
  accentDark: '#c77d00',

  // Backgrounds
  background: '#ffffff',
  surface: '#f5f5f5',
  surfaceVariant: '#ececec',
  card: '#ffffff',

  // Text
  text: '#1a1a1a',
  textSecondary: '#555555',
  textMuted: '#888888',
  textOnPrimary: '#ffffff',
  textOnAccent: '#1a1a1a',

  // Status
  success: '#2e7d32',
  warning: '#ed6c02',
  error: '#d32f2f',
  info: '#0288d1',

  // Attendance colour coding
  present: '#2e7d32',
  absent: '#d32f2f',
  late: '#ed6c02',
  authorised: '#0288d1',

  // Misc
  border: '#dddddd',
  divider: '#e0e0e0',
  overlay: 'rgba(0,0,0,0.5)',
  transparent: 'transparent',

  // White & Black
  white: '#ffffff',
  black: '#000000',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 16,
  xl: 24,
  pill: 100,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  hero: 32,
};

export const FontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 8,
  },
};
