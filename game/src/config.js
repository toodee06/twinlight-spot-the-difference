// Twinlight layout and tuning. The logical stage is 1280 by 800 and the renderer
// scales it to fit the window, so gameplay coordinates never depend on screen size.

export const STAGE = { width: 1280, height: 800 };

export const PICTURE = { width: 600, height: 540, top: 112, leftX: 28, rightX: 652 };

export const RULES = {
  basePoints: 100,
  streakStep: 15,
  maxStreakBonus: 90,
  wrongScorePenalty: 25,
  wrongTimePenalty: 5,
  hintScorePenalty: 40,
  hintsPerLevel: 3,
  minClickRadius: 36,
  timeBonusPerSecond: 2,
};

export const COLOURS = {
  ink: '#17203a',
  paper: '#fff7e8',
  cream: '#ffe9bd',
  gold: '#ffc94d',
  coral: '#ff6b5e',
  teal: '#19b8a6',
  violet: '#6c5ce7',
  muted: '#8b93b8',
  panel: '#232c52',
  panelSoft: '#2e3866',
  line: 'rgba(255,247,232,0.16)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const DISPLAY_FONT = 'Georgia, "Times New Roman", serif';
