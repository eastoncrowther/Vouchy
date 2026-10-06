export type HapticKind = 'selection' | 'light' | 'medium' | 'success';

/**
 * No-op outside iOS. Android communicates touches through Material ripples,
 * so we don't layer custom haptics on top of the system's own feedback.
 */
export function triggerHaptic(_kind: HapticKind): void {}
