// Base64-encoded short fart sound (WAV format, ~0.3s)
export const FART_SFX = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

// Throttle map to prevent rapid-fire sounds
const throttleMap = new Map<string, number>();

/**
 * Plays the fart sound effect with throttling.
 * @param buttonId - Unique identifier for the button
 * @param volumeOn - Whether volume is enabled
 */
export function playFartSound(buttonId: string, volumeOn: boolean) {
  if (!volumeOn) return;

  const now = Date.now();
  const lastPlayed = throttleMap.get(buttonId) || 0;

  // Throttle to 1 sound per 250ms per button
  if (now - lastPlayed < 250) return;

  throttleMap.set(buttonId, now);

  const audio = new Audio(FART_SFX);
  audio.volume = 0.3;
  audio.play().catch(() => {
    // Ignore errors (e.g., user hasn't interacted yet)
  });
}