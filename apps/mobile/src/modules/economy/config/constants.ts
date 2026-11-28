export const MAX_LIVES = 5;

export const LIFE_REGEN_MINUTES = 5;

export const LIFE_REGEN_INTERVAL_MS = LIFE_REGEN_MINUTES * 60 * 1000;

export const COINS_PER_FIRST_WIN = 100;

export const XP_PER_LEVEL_FACTOR = 10;

export const ONLINE_UNLOCK_LEVEL = 22;

export const ONLINE_UNLOCK_XP = 2530;

export const SHOP_UNLOCK_LEVEL = 18;

export const SHOP_UNLOCK_PREVIOUS_LEVEL = 17;

// TODO(spec): Le nombre de vies au départ n'est pas précisé dans le cahier des charges : démarrer à 5 (MAX_LIVES).
export const INITIAL_LIVES = MAX_LIVES;

export const ECONOMY_STORAGE_KEY = 'fourandsquare_economy_v1';

export const ECONOMY_SCHEMA_VERSION = 2;
