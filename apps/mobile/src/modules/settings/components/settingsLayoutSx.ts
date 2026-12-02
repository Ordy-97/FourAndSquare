export const SETTINGS_CONTAINER_SX = {
  py: 1.25,
  pb: 4,
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: 1.25,
} as const;

export const SETTINGS_CARD_SX = { borderRadius: 2 } as const;

export const SETTINGS_CARD_CONTENT_SX = {
  p: 1.25,
  '&:last-child': { pb: 1.25 },
} as const;

export const SETTINGS_CARD_STACK_SX = {
  p: 1.25,
  '&:last-child': { pb: 1.25 },
  display: 'flex',
  flexDirection: 'column',
  gap: 0.75,
} as const;

export const SETTINGS_TITLE_SX = {
  fontWeight: 700,
  fontSize: '0.9rem',
  lineHeight: 1.25,
} as const;

export const SETTINGS_DESC_SX = {
  display: 'block',
  lineHeight: 1.3,
} as const;

export const SETTINGS_ACTION_BTN_SX = {
  minHeight: 44,
  py: 0.5,
  px: 1.5,
  fontSize: '0.82rem',
  alignSelf: 'flex-start',
} as const;
