import type { Entry } from '../../types';

export type GameMode =
  | 'racing'
  | 'battle-bots'
  | 'light-cycles'
  | 'plinko'
  | 'wall-climber'
  | 'battleship'
  | 'wheel'
  | 'kung-fu'
  | 'space-invaders'
  | 'space-defenders'
  | 'street-duel'
  | 'alien-abduction'
  | 'poker'
  | 'claw'
  | 'whac-a-mole'
  | 'angry-birds'
  | 'trick-or-treat'
  | 'pie-eating'
  | 'turkey-escape'
  | 'corn-maze'
  | 'snowball-fight'
  | 'penguin-curling'
  | 'present-unwrap'
  | 'chimney-drop'
  | 'icicle-drop';

/** Per-mode metadata that gets stashed on a winner record. */
export interface ModeWinnerExtras {
  killerInfo?: { name: string; weapon: string; icon?: string; ability?: string };
  effects?: { fire: boolean; ice: boolean; green: boolean; lightning: boolean };
}

export interface ModeViewProps {
  /** Active (non-eliminated) entries, in display order. */
  entries: Entry[];
  /** Full list including eliminated, used for replay/standings. */
  allEntries: Entry[];
  eliminatedIds: number[];
  winOrder: Map<number, number>;
  isRacing: boolean;
  currentWinner: string | null;
  onWinner: (entry: Entry, extras?: ModeWinnerExtras) => void;
  onRaceComplete: () => void;
  onShowFinalStandings: () => void;
  onStartRace: () => void;
  onResetRace: () => void;
}
