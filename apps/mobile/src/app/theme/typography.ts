import type { TypographyVariantsOptions } from '@mui/material/styles';

const FONT_HEADING = '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_BODY = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const typography: TypographyVariantsOptions = {
  fontFamily: FONT_BODY,
  h1: {
    fontFamily: FONT_HEADING,
    fontWeight: 700,
    fontSize: '2rem',
    lineHeight: 1.25,
    letterSpacing: '-0.02em',
  },
  h2: {
    fontFamily: FONT_HEADING,
    fontWeight: 700,
    fontSize: '1.625rem',
    lineHeight: 1.3,
    letterSpacing: '-0.015em',
  },
  h3: {
    fontFamily: FONT_HEADING,
    fontWeight: 600,
    fontSize: '1.375rem',
    lineHeight: 1.35,
    letterSpacing: '-0.01em',
  },
  h4: {
    fontFamily: FONT_HEADING,
    fontWeight: 600,
    fontSize: '1.15rem',
    lineHeight: 1.4,
  },
  h5: {
    fontFamily: FONT_HEADING,
    fontWeight: 600,
    fontSize: '1rem',
    lineHeight: 1.4,
  },
  h6: {
    fontFamily: FONT_HEADING,
    fontWeight: 600,
    fontSize: '0.875rem',
    lineHeight: 1.4,
  },
  subtitle1: {
    fontFamily: FONT_BODY,
    fontWeight: 600,
    fontSize: '1rem',
    lineHeight: 1.5,
  },
  subtitle2: {
    fontFamily: FONT_BODY,
    fontWeight: 500,
    fontSize: '0.875rem',
    lineHeight: 1.5,
  },
  body1: {
    fontFamily: FONT_BODY,
    fontWeight: 400,
    fontSize: '0.9375rem',
    lineHeight: 1.5,
  },
  body2: {
    fontFamily: FONT_BODY,
    fontWeight: 400,
    fontSize: '0.8125rem',
    lineHeight: 1.5,
  },
  button: {
    fontFamily: FONT_HEADING,
    fontWeight: 600,
    fontSize: '0.9375rem',
    textTransform: 'none',
    letterSpacing: '0.01em',
  },
  caption: {
    fontFamily: FONT_BODY,
    fontWeight: 400,
    fontSize: '0.75rem',
    lineHeight: 1.4,
  },
  overline: {
    fontFamily: FONT_HEADING,
    fontWeight: 700,
    fontSize: '0.6875rem',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
};
