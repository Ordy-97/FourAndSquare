/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module 'lottie-web/build/player/lottie_light.min.js' {
  import type { LottiePlayer } from 'lottie-web';
  const lottie: LottiePlayer;
  export default lottie;
}
