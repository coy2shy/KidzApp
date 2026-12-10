// src/styles/global.ts
import { StyleSheet } from 'react-native';
import { theme } from './theme';

export const globalStyles = StyleSheet.create({
  // Layout
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  screen: {
    flex: 1,
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[4],
    paddingBottom: theme.spacing[8],
  },
  screenFull: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  col: {
    flexDirection: 'column',
  },
  colCenter: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  absoluteTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  absoluteBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },

  // Cards
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[5],
    ...theme.shadows.md,
  },
  cardElevated: {
    backgroundColor: theme.colors.surfaceElevated,
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[6],
    ...theme.shadows['3d'],
  },
  cardInteractive: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[5],
    ...theme.shadows.md,
  },
  cardGradient: {
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[6],
    ...theme.shadows['3d'],
  },

  // Buttons
  btnPrimary: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.spacing[6],
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: theme.spacing[2],
    ...theme.shadows.md,
  },
  btnSecondary: {
    backgroundColor: theme.colors.secondary[500],
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.spacing[6],
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: theme.spacing[2],
    ...theme.shadows.md,
  },
  btnAccent: {
    backgroundColor: theme.colors.accent[500],
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.spacing[6],
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: theme.spacing[2],
    ...theme.shadows.md,
  },
  btnGhost: {
    backgroundColor: 'transparent',
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[5],
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: theme.spacing[2],
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },
  btnLarge: {
    paddingVertical: theme.spacing[5],
    paddingHorizontal: theme.spacing[8],
    borderRadius: theme.borderRadius.xxl,
  },
  btnSmall: {
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.borderRadius.lg,
  },
  btnIcon: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Text
  textDisplay: {
    fontFamily: theme.typography.fontFamilies.display,
    fontSize: theme.typography.fontSizes['6xl'],
    lineHeight: theme.typography.fontSizes['6xl'] * theme.typography.lineHeights.tight,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.extrabold,
  },
  textHeadline: {
    fontFamily: theme.typography.fontFamilies.headline,
    fontSize: theme.typography.fontSizes['4xl'],
    lineHeight: theme.typography.fontSizes['4xl'] * theme.typography.lineHeights.tight,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.bold,
  },
  textTitle: {
    fontFamily: theme.typography.fontFamilies.title,
    fontSize: theme.typography.fontSizes['2xl'],
    lineHeight: theme.typography.fontSizes['2xl'] * theme.typography.lineHeights.normal,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  textBody: {
    fontFamily: theme.typography.fontFamilies.body,
    fontSize: theme.typography.fontSizes.base,
    lineHeight: theme.typography.fontSizes.base * theme.typography.lineHeights.normal,
    color: theme.colors.text,
  },
  textBodyLarge: {
    fontFamily: theme.typography.fontFamilies.body,
    fontSize: theme.typography.fontSizes.lg,
    lineHeight: theme.typography.fontSizes.lg * theme.typography.lineHeights.normal,
    color: theme.colors.text,
  },
  textCaption: {
    fontFamily: theme.typography.fontFamilies.caption,
    fontSize: theme.typography.fontSizes.sm,
    lineHeight: theme.typography.fontSizes.sm * theme.typography.lineHeights.normal,
    color: theme.colors.textSecondary,
  },
  textMuted: {
    fontFamily: theme.typography.fontFamilies.bodyRegular,
    fontSize: theme.typography.fontSizes.sm,
    lineHeight: theme.typography.fontSizes.sm * theme.typography.lineHeights.normal,
    color: theme.colors.textMuted,
  },
  textLabel: {
    fontFamily: theme.typography.fontFamilies.title,
    fontSize: theme.typography.fontSizes.sm,
    lineHeight: theme.typography.fontSizes.sm * theme.typography.lineHeights.normal,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textButton: {
    fontFamily: theme.typography.fontFamilies.title,
    fontSize: theme.typography.fontSizes.lg,
    lineHeight: theme.typography.fontSizes.lg * theme.typography.lineHeights.tight,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.bold,
  },
  textButtonSmall: {
    fontFamily: theme.typography.fontFamilies.title,
    fontSize: theme.typography.fontSizes.base,
    lineHeight: theme.typography.fontSizes.base * theme.typography.lineHeights.tight,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },

  // Gradients
  gradientPrimary: {
    // Applied via LinearGradient component
  },
  gradientSecondary: {},
  gradientAccent: {},
  gradientSuccess: {},
  gradientPurple: {},
  gradientRainbow: {},

  // Inputs
  input: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    fontSize: theme.typography.fontSizes.lg,
    fontFamily: theme.typography.fontFamilies.body,
    color: theme.colors.text,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.xs,
  },
  inputFocused: {
    borderColor: theme.colors.borderFocus,
    ...theme.shadows.sm,
  },
  inputError: {
    borderColor: theme.colors.error,
  },

  // Badges
  badge: {
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePrimary: {
    backgroundColor: theme.colors.primary[100],
  },
  badgeSecondary: {
    backgroundColor: theme.colors.secondary[100],
  },
  badgeAccent: {
    backgroundColor: theme.colors.accent[100],
  },
  badgeSuccess: {
    backgroundColor: theme.colors.success[100],
  },
  badgePurple: {
    backgroundColor: theme.colors.purple[100],
  },

  // Dividers
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing[4],
  },
  dividerDashed: {
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginVertical: theme.spacing[4],
  },

  // Lists
  listContainer: {
    paddingVertical: theme.spacing[3],
  },
  listItem: {
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing[2],
    ...theme.shadows.xs,
  },

  // Avatar
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
  },
  avatarMedium: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
  },
  avatarXLarge: {
    width: 120,
    height: 120,
    borderRadius: theme.borderRadius.full,
  },

  // Star rating
  starContainer: {
    flexDirection: 'row',
    gap: theme.spacing[1],
  },
  starFilled: {
    color: theme.colors.secondary[500],
  },
  starEmpty: {
    color: theme.colors.border,
  },

  // Progress
  progressTrack: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },

  // Modal
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing[5],
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[6],
    width: '100%',
    maxWidth: 400,
    ...theme.shadows['3d-strong'],
  },

  // Toast
  toast: {
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[5],
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
  },
  toastSuccess: {
    backgroundColor: theme.colors.success[500],
  },
  toastError: {
    backgroundColor: theme.colors.error,
  },
  toastInfo: {
    backgroundColor: theme.colors.info,
  },

  // Animation helpers
  animateScale: {
    transform: [{ scale: 1 }],
  },
  animateScalePressed: {
    transform: [{ scale: 0.95 }],
  },
  animateFadeIn: {
    opacity: 1,
  },
  animateFadeOut: {
    opacity: 0,
  },
  animateSlideUp: {
    transform: [{ translateY: 0 }],
  },
  animateSlideDown: {
    transform: [{ translateY: 100 }],
  },

  // Accessibility
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    borderWidth: 0,
  },
  focusRing: {
    borderWidth: 3,
    borderColor: theme.colors.borderFocus,
    borderRadius: theme.borderRadius.sm,
  },
});

export const createGradientStyle = (gradientName: keyof typeof theme.gradients) => ({
  // Used with expo-linear-gradient
});

export const shadow = (name: keyof typeof theme.shadows) => theme.shadows[name];

export const spacing = (key: keyof typeof theme.spacing) => theme.spacing[key];

export const radius = (key: keyof typeof theme.borderRadius) => theme.borderRadius[key];