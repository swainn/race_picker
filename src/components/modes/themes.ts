export interface WinnerTheme {
  accent: string;
  accentSoft: string;
  bgGradient: string;
  finalsAccent: string;
  finalsAccentSoft: string;
  finalsBgGradient: string;
  /** Body text color. Defaults to white if not specified. */
  textColor?: string;
  /** Body text color for finals state. Defaults to textColor or white. */
  finalsTextColor?: string;
  /** Headline color in expanded dialog. Defaults to accent. */
  headlineColor?: string;
  /** Headline color in finals state. Defaults to finalsAccent. */
  finalsHeadlineColor?: string;
  fontFamily?: string;
  letterSpacing?: string;
  buttonStyle?: 'outline' | 'solid';
}

const FINALS_GOLD = '#FFE600';
const FINALS_GOLD_SOFT = 'rgba(255, 230, 0, 0.55)';
const FINALS_GOLD_GRADIENT = 'linear-gradient(135deg,#2a1d03 0%,#1a1003 100%)';

export const lightCyclesTheme: WinnerTheme = {
  accent: '#00E5FF',
  accentSoft: 'rgba(0, 229, 255, 0.55)',
  bgGradient: 'linear-gradient(135deg,#03182a 0%,#061026 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  fontFamily: '"Courier New", monospace',
  letterSpacing: '1px',
  buttonStyle: 'outline',
};

export const racingTheme: WinnerTheme = {
  accent: '#236192',
  accentSoft: 'rgba(35, 97, 146, 0.55)',
  bgGradient: 'linear-gradient(135deg,#236192 0%,#1a4d7a 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#F0EEE9',
  buttonStyle: 'solid',
};

export const wallClimberTheme: WinnerTheme = {
  ...racingTheme,
};

export const alienAbductionTheme: WinnerTheme = {
  accent: '#7CFFB2',
  accentSoft: 'rgba(124, 255, 178, 0.55)',
  bgGradient: 'linear-gradient(135deg,#0d1f3c 0%,#1d1038 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#9CFFD0',
  letterSpacing: '1px',
  buttonStyle: 'outline',
};

export const plinkoTheme: WinnerTheme = {
  ...racingTheme,
};

export const battleBotsTheme: WinnerTheme = {
  accent: '#FF4444',
  accentSoft: 'rgba(255, 68, 68, 0.55)',
  bgGradient: 'linear-gradient(135deg,#8B0000 0%,#4a0000 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FF6B6B',
  buttonStyle: 'solid',
};

export const battleshipTheme: WinnerTheme = {
  accent: '#c9a227',
  accentSoft: 'rgba(255, 215, 80, 0.55)',
  bgGradient: 'linear-gradient(135deg,#0d2540 0%,#081830 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  buttonStyle: 'solid',
};

export const kungFuTheme: WinnerTheme = {
  accent: '#E8B23A',
  accentSoft: 'rgba(232, 178, 58, 0.55)',
  bgGradient: 'linear-gradient(135deg,#3a1d12 0%,#1a0f08 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#F4C95D',
  buttonStyle: 'solid',
};

export const invadersTheme: WinnerTheme = {
  accent: '#54FF6B',
  accentSoft: 'rgba(84, 255, 107, 0.55)',
  bgGradient: 'linear-gradient(135deg,#0a0e28 0%,#04050f 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#8CFF9E',
  fontFamily: '"Courier New", monospace',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

export const defendersTheme: WinnerTheme = {
  accent: '#3AD1FF',
  accentSoft: 'rgba(58, 209, 255, 0.55)',
  bgGradient: 'linear-gradient(135deg,#071a2e 0%,#04050f 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#8FE6FF',
  fontFamily: '"Courier New", monospace',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

export const duelTheme: WinnerTheme = {
  accent: '#ff5a3c',
  accentSoft: 'rgba(255, 90, 60, 0.55)',
  bgGradient: 'linear-gradient(135deg,#3a2a56 0%,#241a3a 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#ffcf5d',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

export const wheelTheme: WinnerTheme = {
  accent: '#2d3436',
  accentSoft: 'rgba(45, 52, 54, 0.45)',
  bgGradient: 'linear-gradient(135deg,#fafafa 0%,#e7e9eb 100%)',
  finalsAccent: '#c9a227',
  finalsAccentSoft: 'rgba(201, 162, 39, 0.55)',
  finalsBgGradient: 'linear-gradient(135deg,#fff8d6 0%,#f5e7a4 100%)',
  textColor: '#1a1a1a',
  finalsTextColor: '#2b2b2b',
  buttonStyle: 'solid',
};

/** Poker Night — green felt, gold rail. */
export const pokerTheme: WinnerTheme = {
  accent: '#e8b94a',
  accentSoft: 'rgba(232, 185, 74, 0.35)',
  bgGradient: 'linear-gradient(145deg, #17402c, #0d2419)',
  finalsAccent: '#ffd76b',
  finalsAccentSoft: 'rgba(255, 215, 107, 0.45)',
  finalsBgGradient: 'linear-gradient(145deg, #2a5a3c, #123324)',
  headlineColor: '#ffd76b',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** The Claw — arcade cabinet red and marquee gold. */
export const clawTheme: WinnerTheme = {
  accent: '#ffd23a',
  accentSoft: 'rgba(255, 210, 58, 0.35)',
  bgGradient: 'linear-gradient(145deg, #4a1f2e, #241432)',
  finalsAccent: '#ffe98a',
  finalsAccentSoft: 'rgba(255, 233, 138, 0.45)',
  finalsBgGradient: 'linear-gradient(145deg, #7a2a30, #34183c)',
  headlineColor: '#ffd23a',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Whac-a-Mole — grass green, with a mallet-red headline for the knockout. */
export const whacAMoleTheme: WinnerTheme = {
  accent: '#6FD36B',
  accentSoft: 'rgba(111, 211, 107, 0.55)',
  bgGradient: 'linear-gradient(135deg,#1b3b2a 0%,#0d2017 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  // The per-round card announces a knockout, so the headline wears mallet red.
  headlineColor: '#FF6B5E',
  finalsHeadlineColor: FINALS_GOLD,
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Angry Birds — sky blue and slingshot red. */
export const angryBirdsTheme: WinnerTheme = {
  accent: '#E8453C',
  accentSoft: 'rgba(232, 69, 60, 0.55)',
  bgGradient: 'linear-gradient(135deg,#1a4e7a 0%,#0e2b45 100%)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFD23A',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Trick-or-Treat — porch-light orange on a deep Halloween night. */
export const trickOrTreatTheme: WinnerTheme = {
  accent: '#FF9A3C',
  accentSoft: 'rgba(255, 154, 60, 0.45)',
  bgGradient: 'linear-gradient(145deg, #3a1f4e, #140d23)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFC46B',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Pie Eating Contest — pumpkin filling on a barn-wood brown. */
export const pieEatingTheme: WinnerTheme = {
  accent: '#E2711D',
  accentSoft: 'rgba(226, 113, 29, 0.45)',
  bgGradient: 'linear-gradient(145deg, #6b2d1a, #2b120a)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFD9A0',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Turkey Escape — roast-brown and harvest orange. */
export const turkeyEscapeTheme: WinnerTheme = {
  accent: '#D9772B',
  accentSoft: 'rgba(217, 119, 43, 0.45)',
  bgGradient: 'linear-gradient(145deg, #5a2f14, #2a1608)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFD08A',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Corn Maze — tassel gold on a deep stalk green. */
export const cornMazeTheme: WinnerTheme = {
  accent: '#E8B923',
  accentSoft: 'rgba(232, 185, 35, 0.45)',
  bgGradient: 'linear-gradient(145deg, #3d4a17, #1a2109)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFE27A',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

export const FESTIVE = {
  red: '#D62839',
  green: '#1F8A4C',
  pine: '#0E3B24',
  gold: '#FFD23A',
  snow: '#F6F4EC',
} as const;

/**
 * The same theme in Christmas colours. Pure; never mutates its argument.
 * An outline button prints its label in the accent colour straight on the
 * pine-to-maroon card, where red is too dark to read (about 2.5:1), so outline
 * themes take gold as their accent; solid themes keep red, with white on it.
 */
export function festiveTheme(theme: WinnerTheme): WinnerTheme {
  const outline = theme.buttonStyle === 'outline';
  return {
    ...theme,
    accent: outline ? FESTIVE.gold : FESTIVE.red,
    accentSoft: outline ? 'rgba(255, 210, 58, 0.55)' : 'rgba(214, 40, 57, 0.55)',
    bgGradient: `linear-gradient(135deg,${FESTIVE.pine} 0%,#5E0F1A 100%)`,
    headlineColor: FESTIVE.gold,
    textColor: FESTIVE.snow,
  };
}

/** Snowball Fight — ice blue on a deep winter dusk. */
export const snowballFightTheme: WinnerTheme = {
  accent: '#7FD4FF',
  accentSoft: 'rgba(127, 212, 255, 0.45)',
  bgGradient: 'linear-gradient(145deg, #1d4f7a, #0b1f38)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#F2FAFF',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Penguin Curling — pebbled-ice blue on a polar-night navy. */
export const penguinCurlingTheme: WinnerTheme = {
  accent: '#7FD4F5',
  accentSoft: 'rgba(127, 212, 245, 0.45)',
  bgGradient: 'linear-gradient(145deg, #12426b, #071a2e)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#DFF6FF',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Present Unwrap — ribbon red and gold on an evergreen. */
export const presentUnwrapTheme: WinnerTheme = {
  accent: '#E63946',
  accentSoft: 'rgba(230, 57, 70, 0.45)',
  bgGradient: 'linear-gradient(145deg, #1f5a3a, #0b2a1b)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFD77A',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Santa's Chimney Drop — Santa red on a night-sky navy. */
export const chimneyDropTheme: WinnerTheme = {
  accent: '#D8262E',
  accentSoft: 'rgba(216, 38, 46, 0.45)',
  bgGradient: 'linear-gradient(145deg, #14284d, #070d1f)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFE9C9',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

/** Icicle Drop — frosty cyan on a deep winter blue. */
export const icicleDropTheme: WinnerTheme = {
  accent: '#8FE3FF',
  accentSoft: 'rgba(143, 227, 255, 0.5)',
  bgGradient: 'linear-gradient(145deg, #12355c, #081a33)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#D6F6FF',
  finalsHeadlineColor: FINALS_GOLD,
  letterSpacing: '1px',
  buttonStyle: 'solid',
};
