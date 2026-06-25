export function vibrate(duration = 60): void {
  try {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(duration);
    }
  } catch {
    // Haptics not supported
  }
}
