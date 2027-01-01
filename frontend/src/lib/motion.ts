/**
 * Shared motion timings and easing curves for both the sign-in intro and the
 * dashboard transitions. Mirrors the calm, cinematic title-sequence feel.
 */
export const EASE_ENTER = "cubic-bezier(0.22, 1, 0.36, 1)";
export const EASE_EXIT = "cubic-bezier(0.64, 0, 0.78, 0)";

// Sign-in intro sequence
export const INTRO_HOLD_MS = 3000;
export const INTRO_ENTER_MS = 800;
export const INTRO_EXIT_MS = 600;

// Dashboard one-time opening stagger (greeting -> quote -> activity rows)
export const DASHBOARD_ENTER_MS = 600;
export const DASHBOARD_STAGGER_MS = 80;
/** Cap row stagger so long lists still settle within ~1.2s total. */
export const DASHBOARD_MAX_DELAY_MS = 560;

// Dashboard <-> Activity Detail transitions
export const DETAIL_EXIT_MS = 300;
export const DETAIL_ENTER_MS = 500;
export const BACK_EXIT_MS = 220;
export const BACK_ENTER_MS = 340;

// Inline micro-transitions
export const NUMBER_BLUR_MS = 350;
export const HEATMAP_UNFOLD_MS = 320;
