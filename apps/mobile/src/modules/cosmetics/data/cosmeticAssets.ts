const COSMETIC_ASSET_URLS = import.meta.glob<string>('../../../assets/cosmetics/*.svg', {
  eager: true,
  import: 'default',
});

export function getCosmeticArtUrl(assetPath: string): string {
  const clean = assetPath.split('/').pop() ?? assetPath;
  const entry = Object.entries(COSMETIC_ASSET_URLS).find(([path]) => path.endsWith(`/${clean}`));
  return entry?.[1] ?? '';
}
