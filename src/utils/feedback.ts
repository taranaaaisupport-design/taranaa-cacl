let audioCtx: AudioContext | null = null;

export function triggerTactileFeedback(enabled: boolean, kind: 'tap' | 'equals' | 'clear' = 'tap'): void {
  if (!enabled) return;

  // Haptic feedback on supported mobile devices
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(kind === 'equals' ? 14 : 7);
    } catch {
      // Ignore vibration errors
    }
  }

  // Subtle mechanical keyclick via Web Audio API
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = kind === 'equals' ? 'triangle' : 'sine';
    const baseFreq = kind === 'equals' ? 680 : kind === 'clear' ? 420 : 540;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.025);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // Ignore audio context blocks
  }
}
