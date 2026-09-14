/**
 * Web Audio Engine for Real-Time Voice Clone Detection Workbench
 * Provides real-time FFT frequency analysis, microphone stream ingestion,
 * and realistic synthetic vs. authentic acoustic simulation.
 */

export class VoiceAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private synthOscillators: OscillatorNode[] = [];
  private gainNode: GainNode | null = null;
  private isPlayingSynth: boolean = false;
  private isMicActive: boolean = false;
  private synthTimeout: ReturnType<typeof setTimeout> | null = null;

  public initContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.analyser) {
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.8;
    }
    return this.ctx;
  }

  public async startMicrophone(): Promise<boolean> {
    try {
      this.initContext();
      this.stopSyntheticAudio();
      
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      this.micStream = stream;
      if (this.ctx && this.analyser) {
        this.micSource = this.ctx.createMediaStreamSource(stream);
        this.micSource.connect(this.analyser);
        this.isMicActive = true;
        return true;
      }
    } catch (err) {
      console.warn('Microphone access denied or unavailable:', err);
      this.isMicActive = false;
      return false;
    }
    return false;
  }

  public stopMicrophone() {
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    this.isMicActive = false;
  }

  /**
   * Generates synthetic or organic voice audio frequencies
   * isSynthetic = true adds metallic vocoder phase lock and flat pitch
   */
  public playAcousticSimulation(isSynthetic: boolean, durationSeconds: number = 8, onEnded?: () => void) {
    this.initContext();
    this.stopSyntheticAudio();
    this.stopMicrophone();

    if (!this.ctx || !this.analyser) return;

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.2, this.ctx.currentTime + 0.1);
    
    masterGain.connect(this.analyser);
    masterGain.connect(this.ctx.destination);
    this.gainNode = masterGain;

    const baseFreq = isSynthetic ? 118 : 124;
    const formants = isSynthetic 
      ? [baseFreq, baseFreq * 2.1, baseFreq * 4.2, baseFreq * 8.0] 
      : [baseFreq, baseFreq * 2.02, baseFreq * 3.95, baseFreq * 7.85];

    this.synthOscillators = [];

    formants.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      
      osc.type = isSynthetic ? (idx === 0 ? 'sawtooth' : 'triangle') : (idx === 0 ? 'triangle' : 'sine');
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      if (isSynthetic) {
        // AI Vocoder: Rigid, robotic, flat pitch contour with artificial harmonic lock
        oscGain.gain.setValueAtTime(0.3 / (idx + 1), this.ctx.currentTime);
        // Periodic glitch at phoneme step
        osc.frequency.setValueAtTime(freq * 1.08, this.ctx.currentTime + 2.4);
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + 2.45);
      } else {
        // Organic Human: Natural micro-tremor (~9Hz vibrato) and pitch drift
        const lfo = this.ctx.createOscillator();
        lfo.frequency.setValueAtTime(9.2, this.ctx.currentTime);
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(1.8, this.ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();
        this.synthOscillators.push(lfo);
        
        // Gentle human inflection
        osc.frequency.linearRampToValueAtTime(freq * 1.05, this.ctx.currentTime + 1.5);
        osc.frequency.linearRampToValueAtTime(freq * 0.98, this.ctx.currentTime + 3.5);
        osc.frequency.linearRampToValueAtTime(freq, this.ctx.currentTime + 5.0);

        oscGain.gain.setValueAtTime(0.25 / (idx + 1), this.ctx.currentTime);
      }

      osc.connect(oscGain);
      oscGain.connect(masterGain);
      osc.start();
      this.synthOscillators.push(osc);
    });

    this.isPlayingSynth = true;

    // Schedule stop
    this.synthTimeout = setTimeout(() => {
      this.stopSyntheticAudio();
      if (onEnded) onEnded();
    }, durationSeconds * 1000);
  }

  public stopSyntheticAudio() {
    if (this.synthTimeout) {
      clearTimeout(this.synthTimeout);
      this.synthTimeout = null;
    }
    this.synthOscillators.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    this.synthOscillators = [];
    if (this.gainNode) {
      try {
        this.gainNode.disconnect();
      } catch {
        // disconnect
      }
      this.gainNode = null;
    }
    this.isPlayingSynth = false;
  }

  public getFrequencyData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(256).fill(0);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public getTimeDomainData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(256).fill(128);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(data);
    return data;
  }

  public getIsPlaying(): boolean {
    return this.isPlayingSynth || this.isMicActive;
  }

  public getIsMicActive(): boolean {
    return this.isMicActive;
  }

  public cleanup() {
    this.stopSyntheticAudio();
    this.stopMicrophone();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close();
    }
    this.ctx = null;
    this.analyser = null;
  }
}

export const voiceEngine = new VoiceAudioEngine();
