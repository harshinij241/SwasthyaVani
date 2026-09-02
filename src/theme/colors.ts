// SwasthyaVani Design System — Colors
// Healthcare-focused palette: trustworthy, accessible, high-contrast

export const Colors = {
  // Primary — Deep Teal (trust, health, calm)
  primary: '#0A6E6E',
  primaryLight: '#1A9A9A',
  primaryDark: '#054F4F',
  primarySurface: '#E6F4F4',

  // Secondary — Warm Amber (approachable, rural-friendly)
  secondary: '#D97706',
  secondaryLight: '#F59E0B',
  secondaryDark: '#B45309',
  secondarySurface: '#FEF3C7',

  // Background
  background: '#F8FAFA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: '#D1E0E0',
  borderLight: '#E8F0F0',

  // Text
  textPrimary: '#0F2B2B',
  textSecondary: '#4A6E6E',
  textTertiary: '#7A9999',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',

  // Triage Levels — high contrast, accessible
  triageRed: '#DC2626',
  triageRedBg: '#FEF2F2',
  triageRedBorder: '#FECACA',

  triageOrange: '#EA580C',
  triageOrangeBg: '#FFF7ED',
  triageOrangeBorder: '#FED7AA',

  triageYellow: '#CA8A04',
  triageYellowBg: '#FEFCE8',
  triageYellowBorder: '#FEF08A',

  triageGreen: '#16A34A',
  triageGreenBg: '#F0FDF4',
  triageGreenBorder: '#BBF7D0',

  // Status
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
  info: '#0A6E6E',

  // Online / Offline
  online: '#16A34A',
  offline: '#6B7280',

  // Overlays
  overlay: 'rgba(10, 110, 110, 0.15)',
  overlayDark: 'rgba(0, 0, 0, 0.5)',

  // Recording
  recording: '#DC2626',
  recordingPulse: 'rgba(220, 38, 38, 0.2)',

  // Card / Shadow
  shadow: 'rgba(10, 110, 110, 0.12)',

  // Disabled
  disabled: '#9CA3AF',
  disabledBg: '#F3F4F6',
} as const;

export type ColorKey = keyof typeof Colors;
