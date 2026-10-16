import { frCommon } from './locales/fr/common.js';
import { frNav } from './locales/fr/nav.js';
import { frMap } from './locales/fr/map.js';
import { frArena } from './locales/fr/arena.js';
import { frLounge } from './locales/fr/lounge.js';
import { frSeason } from './locales/fr/season.js';
import { frShop } from './locales/fr/shop.js';
import { frTheme } from './locales/fr/theme.js';

import { enCommon } from './locales/en/common.js';
import { enNav } from './locales/en/nav.js';
import { enMap } from './locales/en/map.js';
import { enArena } from './locales/en/arena.js';
import { enLounge } from './locales/en/lounge.js';
import { enSeason } from './locales/en/season.js';
import { enShop } from './locales/en/shop.js';
import { enTheme } from './locales/en/theme.js';

export const resources = {
  fr: {
    translation: {
      common: frCommon,
      nav: frNav,
      map: frMap,
      arena: frArena,
      lounge: frLounge,
      season: frSeason,
      shop: frShop,
      theme: frTheme,
    },
  },
  en: {
    translation: {
      common: enCommon,
      nav: enNav,
      map: enMap,
      arena: enArena,
      lounge: enLounge,
      season: enSeason,
      shop: enShop,
      theme: enTheme,
    },
  },
} as const;
