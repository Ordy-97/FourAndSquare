# Module Board - FourAndSquare

Le module `board` assure l'affichage, les interactions tactiles, le moteur d'animation, la gestion audio/haptique et la session de jeu connectée aux règles pures et à l'IA de `game-core`.

## API de la Session (`useGameSession`)

Le hook `useGameSession(config, options)` orchestre le déroulement de la partie :

```typescript
const {
  state, // GameState immuable issu de game-core
  play, // (point: Point) => void - pose un point pour le joueur actif
  status, // 'idle' | 'playing' | 'paused' | 'game_over'
  aiThinking, // boolean - true lorsque l'IA délibère
  remainingMs, // number | null - temps restant sur le tour en mode chronoTurn
  result, // GameResult - état de fin de partie et vainqueur
  restart, // () => void - réinitialise la partie
} = useGameSession(config, options);
```

### Options (`GameSessionOptions`)

- `vsAi?: boolean` : active le jeu contre l'IA sur le joueur 2 (désactivé par défaut).
- `aiLevel?: AiLevel` : palier de force de l'IA (`'beginner'` à `'hard'`).
- `chronoSeconds?: number` : durée du compte à rebours par tour (10 s par défaut).
- `onEvent?: (event: GameSessionEvent) => void` : écouteur d'événements typés.
- `ports?: Partial<GameSessionPorts>` : injection des ports `clock`, `scheduler`, `random` (permettant un test 100 % déterministe).

### Événements émis (`GameSessionEvent`)

- `stonePlaced` : `{ type: 'stonePlaced', player, point }`
- `squareFormed` : `{ type: 'squareFormed', player, square, comboCount }`
- `bonusTurn` : `{ type: 'bonusTurn', player }`
- `gameOver` : `{ type: 'gameOver', winner }`

### Gestionnaire d'effets (`createEffectsHandler`)

Relie les événements de session aux effets visuels, sonores et haptiques sans coupler la logique métier :

```typescript
const effectsHandler = createEffectsHandler({
  audio, // AudioPort (Howler)
  haptics, // HapticsPort (@capacitor/haptics)
  triggerAnimation, // Enregistrement d'animation dans le moteur rAF
  triggerBanner, // Affichage du bandeau "REJOUE !" (800 ms)
  soundEnabled, // () => boolean
  hapticsEnabled, // () => boolean
});
```
