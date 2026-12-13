const SANCTUARY_ASSET_URLS = import.meta.glob<string>('../../../assets/sanctuaries/*.svg', {
  eager: true,
  import: 'default',
});

const COSMETIC_ASSET_URLS = import.meta.glob<string>('../../../assets/cosmetics/*.svg', {
  eager: true,
  import: 'default',
});

function lookupAsset(map: Record<string, string>, fileName: string): string {
  const clean = fileName.split('/').pop() ?? fileName;
  const entry = Object.entries(map).find(([path]) => path.endsWith(`/${clean}`));
  return entry?.[1] ?? '';
}

export function getSanctuaryArtUrl(fileName: string): string {
  return lookupAsset(SANCTUARY_ASSET_URLS, fileName);
}

export function getCosmeticArtUrl(fileName: string): string {
  return lookupAsset(COSMETIC_ASSET_URLS, fileName);
}
