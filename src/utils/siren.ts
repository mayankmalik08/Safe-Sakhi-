// Web Audio API emergency siren synthesizer
let audioCtx: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gainNode: GainNode | null = null;
let sirenInterval: NodeJS.Timeout | null = null;

export const sirenPlayer = {
  isPlaying: false,

  start() {
    if (this.isPlaying) return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      audioCtx = new AudioContextClass();
      oscillator = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();

      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(750, audioCtx.currentTime);

      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();

      let high = false;
      sirenInterval = setInterval(() => {
        if (!audioCtx || !oscillator) return;
        const targetFreq = high ? 650 : 950;
        oscillator.frequency.exponentialRampToValueAtTime(targetFreq, audioCtx.currentTime + 0.35);
        high = !high;
      }, 400);

      this.isPlaying = true;
    } catch (e) {
      console.warn('Audio siren start failed (device may require gesture):', e);
    }
  },

  stop() {
    if (!this.isPlaying) return;
    try {
      if (sirenInterval) {
        clearInterval(sirenInterval);
        sirenInterval = null;
      }
      if (oscillator) {
        oscillator.stop();
        oscillator.disconnect();
        oscillator = null;
      }
      if (gainNode) {
        gainNode.disconnect();
        gainNode = null;
      }
      if (audioCtx) {
        audioCtx.close();
        audioCtx = null;
      }
    } catch (e) {
      console.warn('Error stopping audio siren:', e);
    }
    this.isPlaying = false;
  },
};
