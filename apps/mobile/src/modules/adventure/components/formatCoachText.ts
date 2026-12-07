export function formatCoachText(text: string): string {
  return text.replace(/ ([!?:;])/g, '\u00A0$1');
}
