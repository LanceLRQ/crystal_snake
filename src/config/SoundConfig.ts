export const SOUNDS = {
  MOVE_TICK:      { frequency: 600,  duration: 0.05, type: 'tone' as const },
  EAT_APPLE:      { frequency: 880,  duration: 0.08, type: 'tone' as const, ramp: 'up' as const },
  EAT_SPECIAL:    { frequency: 1200, duration: 0.12, type: 'tone' as const, ramp: 'up' as const },
  EAT_POWERUP:    { frequency: 660,  duration: 0.15, type: 'tone' as const, ramp: 'up' as const },
  BOMB_EXPLODE:   { duration: 0.4, type: 'noise' as const },
  SNAKE_DEATH:    { frequency: 150,  duration: 0.5, type: 'tone' as const, ramp: 'down' as const },
  LEVEL_WIN:      { frequency: 523,  duration: 0.6, type: 'tone' as const, ramp: 'up' as const },
  EXTRA_LIFE:     { frequency: 1000, duration: 0.2, type: 'tone' as const, ramp: 'up' as const },
  COMBO_TRIGGER:  { frequency: 1100, duration: 0.1, type: 'tone' as const, ramp: 'up' as const },
  SPEED_UP:       { frequency: 600,  duration: 0.15, type: 'tone' as const, ramp: 'up' as const },
  UI_CLICK:       { frequency: 800,  duration: 0.03, type: 'tone' as const },
  BLITZ_TICK:     { frequency: 400,  duration: 0.05, type: 'tone' as const },
  SHIELD_BREAK:   { duration: 0.3, type: 'noise' as const },
} as const;

export type SoundName = keyof typeof SOUNDS;
