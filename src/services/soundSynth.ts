/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundSynthController {
  private ctx: AudioContext | null = null;
  private isInitialized = false;

  // Analyser node for dynamic visual feedback
  private analyser: AnalyserNode | null = null;

  // Soundscape nodes
  private rainNoiseNode: AudioWorkletNode | ScriptProcessorNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;

  private cricketGain: GainNode | null = null;
  private cricketIntervalId: any = null;

  private keyboardGain: GainNode | null = null;

  private padGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];

  // Master volumes (0 to 1)
  private volumes: { [key: string]: number } = {
    rain: 0.3,
    crickets: 0.1,
    keyboard: 0.2,
    lofiPad: 0.2,
    drums: 0.4,
  };

  // Sequencer variables
  private sequencerTimerId: any = null;
  private currentStep = 0;
  private tempo = 84; // chill lofi bpm
  private grid: boolean[][] = [
    [true, false, false, false, true, false, false, false], // Kick
    [false, false, true, false, false, false, true, false],  // Snare
    [true, true, true, true, true, true, true, true],       // Hi-hat
    [true, false, false, true, false, true, false, false],  // Synth Melody
  ];
  private onStepCallback: ((step: number) => void) | null = null;
  private isSequencerRunning = false;

  constructor() {
    // Left empty, wait for user gesture to initialize
  }

  public init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Create Analyser Node connected to master destination
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64; // Low FFT size is lightweight and perfect for visual rhythms
      this.analyser.connect(this.ctx.destination);

      this.isInitialized = true;

      // Create Rain Node (Brown noise synthesis)
      this.setupRain();

      // Create Crickets chirping loop
      this.setupCrickets();

      // Setup Keyboard click channel
      this.setupKeyboardChannel();

      // Setup Warm Lofi Synthesizer Pads
      this.setupLofiPads();
    } catch (e) {
      console.error("Web Audio API not supported", e);
    }
  }

  private getDestination(): AudioNode {
    if (this.analyser) return this.analyser;
    if (this.ctx) return this.ctx.destination;
    throw new Error("Audio Context is not initialized yet");
  }

  // 1. Rain noise generator (brownish color)
  private setupRain() {
    if (!this.ctx) return;
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    // Generate brown-like noise
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 4.5; // Compensate loss of gain
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = "lowpass";
    this.rainFilter.frequency.value = 800;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = this.volumes.rain;

    noiseSource.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.getDestination());

    noiseSource.start();
  }

  // 2. Synthesize night crickets chirping
  private setupCrickets() {
    if (!this.ctx) return;
    this.cricketGain = this.ctx.createGain();
    this.cricketGain.gain.value = this.volumes.crickets * 0.3;
    this.cricketGain.connect(this.getDestination());

    // Chirping timer
    const playChirp = () => {
      if (!this.ctx || this.volumes.crickets <= 0.01) return;
      
      const now = this.ctx.currentTime;
      const cricketOsc = this.ctx.createOscillator();
      const cricketFinGain = this.ctx.createGain();
      
      cricketOsc.type = "triangle";
      cricketOsc.frequency.value = 3500; // High pitch chirp

      // Modulation for stutter chirps
      cricketFinGain.gain.setValueAtTime(0, now);
      for (let i = 0; i < 4; i++) {
        const pulseStart = now + i * 0.08;
        cricketFinGain.gain.linearRampToValueAtTime(0.08, pulseStart + 0.02);
        cricketFinGain.gain.linearRampToValueAtTime(0, pulseStart + 0.06);
      }

      const highPass = this.ctx.createBiquadFilter();
      highPass.type = 'highpass';
      highPass.frequency.value = 2500;

      cricketOsc.connect(highPass);
      highPass.connect(cricketFinGain);
      cricketFinGain.connect(this.cricketGain!);
      
      cricketOsc.start(now);
      cricketOsc.stop(now + 0.45);
    };

    // Chirp every 3 to 5 seconds
    this.cricketIntervalId = setInterval(() => {
      if (Math.random() > 0.4) {
        playChirp();
      }
    }, 3200);
  }

  // 3. Keyboard clicking sound designer
  private setupKeyboardChannel() {
    if (!this.ctx) return;
    this.keyboardGain = this.ctx.createGain();
    this.keyboardGain.gain.value = this.volumes.keyboard;
    this.keyboardGain.connect(this.getDestination());
  }

  public triggerKeyboardClick() {
    if (!this.ctx || !this.isInitialized) return;
    const now = this.ctx.currentTime;

    // A keyboard sound is a short bandpassed click + tiny organic resonance
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const bandPass = this.ctx.createBiquadFilter();

    osc.type = Math.random() > 0.5 ? "sine" : "triangle";
    // Slight variance in pitch for realism
    osc.frequency.setValueAtTime(300 + Math.random() * 500, now);
    
    bandPass.type = "bandpass";
    bandPass.frequency.setValueAtTime(800 + Math.random() * 400, now);
    bandPass.Q.setValueAtTime(2.0, now);

    gainNode.gain.setValueAtTime(0.12, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(bandPass);
    bandPass.connect(gainNode);
    gainNode.connect(this.keyboardGain || this.getDestination());

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 4. Warm Lofi Pad synthesis
  private setupLofiPads() {
    if (!this.ctx) return;
    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = this.volumes.lofiPad * 0.4;
    
    // Low pass filter
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(450, this.ctx.currentTime);
    
    // Detune resonance to make it fuzzy and nostalgic
    this.padGain.connect(lp);
    lp.connect(this.getDestination());
  }

  public playLofiChord(isOn: boolean) {
    if (!this.ctx || !this.isInitialized) return;
    const now = this.ctx.currentTime;

    // Stop previous voices
    this.padOscs.forEach(o => {
      try { o.stop(now); } catch(e){}
    });
    this.padOscs = [];

    if (!isOn) return;

    // F minor lofi chord: F3 (174.61), Ab3 (207.65), C4 (261.63), Eb4 (311.13)
    const frequencies = [174.61, 207.65, 261.63, 311.13];

    frequencies.forEach(f => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const voiceGain = this.ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 1.5, now); // slightly detuned
      
      voiceGain.gain.setValueAtTime(0, now);
      voiceGain.gain.linearRampToValueAtTime(0.2, now + 0.5); // Warm slow attack
      
      osc.connect(voiceGain);
      voiceGain.connect(this.padGain!);
      
      osc.start(now);
      this.padOscs.push(osc);
    });
  }

  // 5. Individual Drum Synth Elements for sequencer and drum tabs
  public triggerDrum(type: string) {
    if (!this.ctx || !this.isInitialized) return;
    const now = this.ctx.currentTime;

    const volumeScale = this.volumes.drums;

    if (type === "kick") {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = "sine";
      // Quick pitch sweep
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.15);
      
      gainNode.gain.setValueAtTime(0.8 * volumeScale, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      
      osc.connect(gainNode);
      gainNode.connect(this.getDestination());
      osc.start(now);
      osc.stop(now + 0.2);
    } 
    else if (type === "snare") {
      // Snare is noise + sine tone
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(180, now);
      oscGain.gain.setValueAtTime(0.2 * volumeScale, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      
      // Noise
      const bufferSize = this.ctx.sampleRate * 0.15;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.setValueAtTime(1200, now);
      noiseFilter.Q.setValueAtTime(1.5, now);
      
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.4 * volumeScale, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      
      osc.connect(oscGain);
      oscGain.connect(this.getDestination());
      
      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.getDestination());
      
      osc.start(now);
      noiseSource.start(now);
      
      osc.stop(now + 0.12);
      noiseSource.stop(now + 0.15);
    } 
    else if (type === "hat") {
      // Hihat is ultra high passed noise
      const bufferSize = this.ctx.sampleRate * 0.04;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(8000, now);
      
      const gainNode = this.ctx.createGain();
      gainNode.gain.setValueAtTime(0.25 * volumeScale, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      
      noiseSource.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.getDestination());
      
      noiseSource.start(now);
      noiseSource.stop(now + 0.05);
    }
    else if (type === "synth") {
      // Chill high notes
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = "sine";
      const pitches = [523.25, 587.33, 659.25, 783.99, 880.00]; // Pentatonic scale C5 D5 E5 G5 A5
      const note = pitches[Math.floor(Math.random() * pitches.length)];
      
      osc.frequency.setValueAtTime(note, now);
      
      gainNode.gain.setValueAtTime(0.15 * volumeScale, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      
      const delay = this.ctx.createDelay();
      delay.delayTime.value = 0.18;
      
      const delayGain = this.ctx.createGain();
      delayGain.gain.value = 0.25;
      
      osc.connect(gainNode);
      gainNode.connect(this.getDestination());
      
      // Delay effect for cozy vibe
      gainNode.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(this.getDestination());
      
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  // 6. Volumetric manipulation
  public setVolume(type: string, value: number) {
    this.volumes[type] = value;
    if (!this.ctx) return;

    if (type === "rain" && this.rainGain) {
      this.rainGain.gain.setValueAtTime(value, this.ctx.currentTime);
    }
    if (type === "crickets" && this.cricketGain) {
      this.cricketGain.gain.setValueAtTime(value * 0.3, this.ctx.currentTime);
    }
    if (type === "keyboard" && this.keyboardGain) {
      this.keyboardGain.gain.setValueAtTime(value, this.ctx.currentTime);
    }
    if (type === "lofiPad" && this.padGain) {
      this.padGain.gain.setValueAtTime(value * 0.4, this.ctx.currentTime);
    }
  }

  // 7. Sequencer Control
  public startSequencer(callback: (step: number) => void) {
    if (!this.ctx) this.init();
    this.init();
    
    if (this.isSequencerRunning) return;
    this.onStepCallback = callback;
    this.isSequencerRunning = true;
    this.currentStep = 0;
    
    const interval = (60 / this.tempo) / 2; // Eighth notes
    
    const scheduler = () => {
      this.playStep();
      if (this.onStepCallback) {
        this.onStepCallback(this.currentStep);
      }
      this.currentStep = (this.currentStep + 1) % 8;
    };
    
    scheduler(); // play immediate
    this.sequencerTimerId = setInterval(scheduler, interval * 1000);
  }

  public stopSequencer() {
    if (this.sequencerTimerId) {
      clearInterval(this.sequencerTimerId);
      this.sequencerTimerId = null;
    }
    this.isSequencerRunning = false;
    this.currentStep = 0;
    this.playLofiChord(false);
  }

  private playStep() {
    const step = this.currentStep;
    
    // Drum elements: row 0=Kick, row 1=Snare, row 2=Hihat, row 3=Melody
    if (this.grid[0][step]) this.triggerDrum("kick");
    if (this.grid[1][step]) this.triggerDrum("snare");
    if (this.grid[2][step]) this.triggerDrum("hat");
    if (this.grid[3][step]) this.triggerDrum("synth");

    // Play a nice atmospheric chord pad periodically at step 0 & 4
    if (step === 0 && this.volumes.lofiPad > 0.01) {
      this.playLofiChord(true);
    }
    if (step === 4 && this.volumes.lofiPad > 0.01) {
      this.playLofiChord(true);
    }
  }

  // Interactive sequencer grid mutators
  public toggleGridCell(trackIndex: number, stepIndex: number): boolean {
    this.grid[trackIndex][stepIndex] = !this.grid[trackIndex][stepIndex];
    return this.grid[trackIndex][stepIndex];
  }

  public getGrid(): boolean[][] {
    return this.grid;
  }

  public getStep(): number {
    return this.currentStep;
  }

  // Real-time getters for analyser data
  public getSoundLevel(): number {
    if (!this.analyser || !this.isInitialized || !this.ctx) return 0;
    const array = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(array);
    let sum = 0;
    for (let i = 0; i < array.length; i++) {
      sum += array[i];
    }
    return sum / array.length / 255; // Returns normalized 0.0 to 1.0 sound pressure
  }

  public getFrequencyLevels(): number[] {
    if (!this.analyser || !this.isInitialized || !this.ctx) return [];
    const array = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(array);
    return Array.from(array).map(val => val / 255);
  }

  public getVolumes() {
    return this.volumes;
  }

  public getTempo(): number {
    return this.tempo;
  }

  public setTempo(bpm: number) {
    this.tempo = bpm;
    if (this.isSequencerRunning) {
      const oldCallback = this.onStepCallback;
      this.stopSequencer();
      if (oldCallback) this.startSequencer(oldCallback);
    }
  }

  public isRunning(): boolean {
    return this.isSequencerRunning;
  }

  public isEngineInitialized(): boolean {
    return this.isInitialized;
  }

  public destroy() {
    this.stopSequencer();
    if (this.cricketIntervalId) {
      clearInterval(this.cricketIntervalId);
    }
    this.padOscs.forEach(o => {
      try { o.stop(); } catch(e){}
    });
    if (this.ctx) {
      this.ctx.close();
    }
  }
}

export const soundSynth = new SoundSynthController();
