import React, { useState, useEffect } from "react";
import { useI18n } from "../utils/i18n";
import { soundSynth } from "../services/soundSynth";
import { 
  Volume2, 
  VolumeX, 
  HelpCircle,
  Play, 
  Square, 
  Sparkles, 
  Music, 
  CloudRain, 
  Gamepad2, 
  Sliders, 
  Keyboard, 
  Compass,
  Volume,
  ChevronDown,
  ChevronUp,
  Cpu
} from "lucide-react";

interface LofiAudioWidgetProps {
  activeTheme: string; // "gold" | "emerald" | "sapphire" | "ruby"
}

export const LofiAudioWidget: React.FC<LofiAudioWidgetProps> = ({ activeTheme }) => {
  const { language } = useI18n();

  // Collapsed status tray state
  const [isOpen, setIsOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(soundSynth.isEngineInitialized());
  const [isPlaying, setIsPlaying] = useState(soundSynth.isRunning());
  
  // Audio volume slider mix states (0 to 100)
  const [volumes, setVolumes] = useState({
    rain: 30,
    crickets: 12,
    keyboard: 25,
    lofiPad: 20,
    drums: 45
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [bpm, setBpm] = useState(soundSynth.getTempo());

  // Synergize volumes initially and whenever engine reboots
  useEffect(() => {
    if (isInitialized) {
      soundSynth.setVolume("rain", volumes.rain / 100);
      soundSynth.setVolume("crickets", volumes.crickets / 100);
      soundSynth.setVolume("keyboard", volumes.keyboard / 100);
      soundSynth.setVolume("lofiPad", volumes.lofiPad / 100);
      soundSynth.setVolume("drums", volumes.drums / 100);
    }
  }, [isInitialized]);

  // Handle engine ignition via user gesture
  const handleIgniteEngine = () => {
    soundSynth.init();
    setIsInitialized(true);

    // Turn on lofi mechanical typewriter click sound feedback automatically
    soundSynth.setVolume("keyboard", volumes.keyboard / 100);
    soundSynth.setVolume("rain", volumes.rain / 100);
    soundSynth.setVolume("crickets", volumes.crickets / 100);
    soundSynth.setVolume("lofiPad", volumes.lofiPad / 100);
    soundSynth.setVolume("drums", volumes.drums / 100);
  };

  const handleToggleSequencer = () => {
    if (!isInitialized) {
      handleIgniteEngine();
    }
    
    if (isPlaying) {
      soundSynth.stopSequencer();
      setIsPlaying(false);
    } else {
      soundSynth.startSequencer((step) => {
        setCurrentStep(step);
      });
      setIsPlaying(true);
    }
  };

  const handleAdjustVolume = (channel: string, val: number) => {
    setVolumes(prev => ({ ...prev, [channel]: val }));
    soundSynth.setVolume(channel, val / 100);
  };

  const handleTempoChange = (newBpm: number) => {
    const clamped = Math.max(60, Math.min(140, newBpm));
    setBpm(clamped);
    soundSynth.setTempo(clamped);
  };

  // Keep track of engine status when tabs switch
  useEffect(() => {
    const interval = setInterval(() => {
      setIsInitialized(soundSynth.isEngineInitialized());
      setIsPlaying(soundSynth.isRunning());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Theme Accent classes mapping helper
  const getThemeAccentClass = () => {
    if (activeTheme === "emerald") return "text-emerald-400 border-emerald-500/20 hover:border-emerald-500/40 bg-emerald-500/10";
    if (activeTheme === "sapphire") return "text-blue-400 border-blue-500/20 hover:border-blue-500/40 bg-blue-500/10";
    if (activeTheme === "ruby") return "text-red-400 border-red-500/20 hover:border-red-500/40 bg-red-500/10";
    return "text-amber-400 border-amber-500/20 hover:border-amber-500/40 bg-amber-500/10";
  };

  const getThemeLightAccentCls = () => {
    if (activeTheme === "emerald") return "emerald";
    if (activeTheme === "sapphire") return "blue";
    if (activeTheme === "ruby") return "red";
    return "amber";
  };

  const accentColorHex = () => {
    if (activeTheme === "emerald") return "#10b981";
    if (activeTheme === "sapphire") return "#3b82f6";
    if (activeTheme === "ruby") return "#ef4444";
    return "#f59e0b"; // gold
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 font-arabic select-none text-slate-200">
      
      {/* 1. COMPACT FLOAT TRIGGER BUTTON */}
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className={`flex items-center gap-2 p-3 rounded-2xl bg-[#070b12]/95 border-2 border-slate-900 shadow-2xl hover:border-amber-500/40 transition-all duration-300 group ${getThemeAccentClass()}`}
        >
          <div className="relative">
            {isPlaying && (
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
            )}
            <Music className={`w-5 h-5 group-hover:rotate-12 transition-transform duration-300 ${isPlaying ? 'animate-bounce' : ''}`} />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline-block">
            {language === 'ar' ? 'لـوفـاي الـمـبـرمـج' : 'Coder Lofi Player'}
          </span>
        </button>
      ) : (
        
        /* 2. MAIN MODULAR SYNTHESIZER PANEL FRAME */
        <div className="w-80 bg-[#070b12]/95 rounded-[22px] border border-slate-900 shadow-3xl overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300 backdrop-blur-xl">
          
          {/* Header Panel Tab */}
          <div className="flex items-center justify-between p-3.5 bg-slate-950/60 border-b border-slate-900/60">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 opacity-80" />
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 opacity-80" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 opacity-80" />
              </div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#f59e0b] ml-1">
                Z_LOFI SYSTEM v1.3
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-900 text-slate-500 hover:text-white transition"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            
            {/* INITIALIZATION GATEWAY PROMPT */}
            {!isInitialized ? (
              <div className="text-center p-3 space-y-3 bg-amber-500/5 rounded-2xl border border-amber-500/10">
                <p className="text-[11px] text-slate-400 leading-relaxed leading-arabic">
                  {language === 'ar' 
                    ? "لبدء نظام المؤثرات الصوتية والخلفية المتفاعلة، نرجو الموافقة على تشغيل الصوت في المتصفح." 
                    : "To ignite the keyboard typewriter click audio feedback and sync real-time visualizers, please initialize system audio."}
                </p>
                <button
                  onClick={handleIgniteEngine}
                  style={{ backgroundColor: accentColorHex() }}
                  className="w-full py-2 rounded-xl text-slate-950 text-xs font-bold transition-all shadow-md active:scale-95"
                >
                  {language === 'ar' ? "تنشيط جهاز الصوت التفاعلي" : "Ignite Sound Oracle"}
                </button>
              </div>
            ) : (
              
              /* REACTION ACTIVE HUD AREA */
              <div className="space-y-4">
                
                {/* Master Drum Sequencer Controls */}
                <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-900 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-amber-505" style={{ color: accentColorHex() }} />
                      <span className="text-xs font-extrabold text-white">
                        {language === 'ar' ? "إيقاعات مبرمج لوفاي" : "Lofi Sequencer Step Beats"}
                      </span>
                    </div>

                    {/* Beats Per Minute Tempo Meter */}
                    <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-lg">
                      <span className="text-[10px] text-slate-400 tracking-wider">BPM</span>
                      <input 
                        type="number"
                        min="60"
                        max="140"
                        value={bpm}
                        onChange={(e) => handleTempoChange(Number(e.target.value))}
                        className="w-8 text-[11px] font-mono font-bold bg-transparent text-[#f59e0b] text-center focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Play / Stop Master Switch */}
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <button
                      onClick={handleToggleSequencer}
                      className={`col-span-4 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-slate-950 bg-amber-500 hover:bg-amber-400`}
                      style={{ backgroundColor: isPlaying ? "#ef4444" : accentColorHex(), color: isPlaying ? "#ffffff" : "#070b12" }}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Start</span>
                        </>
                      )}
                    </button>

                    {/* Lofi Sequencer Led Step Pulse Nodes */}
                    <div className="col-span-8 flex items-center justify-between gap-1 p-1 bg-slate-900 border border-slate-850 rounded-xl px-2">
                      {[0, 1, 2, 3, 4, 5, 6, 7].map((s) => {
                        const isCurrent = currentStep === s && isPlaying;
                        return (
                          <div
                            key={s}
                            className={`w-2.5 h-2.5 rounded-full transition-all duration-150 ${
                              isCurrent 
                                ? "bg-amber-400 scale-125 shadow-lg shadow-amber-500/40" 
                                : "bg-slate-800"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* MIXING CONSOLE - MULTICHANNEL CHANNELS VOLUME SLIDERS */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block px-1">
                    {language === 'ar' ? 'خلاط ومبدل النغمات الفرعية' : 'Atmospheric Mixer Elements'}
                  </span>

                  <div className="space-y-2.5 p-3 rounded-2xl bg-slate-950/40 border border-slate-900">
                    
                    {/* Channel 1: Mechanical Typing Click clicks */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Keyboard className="w-3.5 h-3.5 text-slate-500" />
                          {language === 'ar' ? 'أصوات أزرار الكتابة (كيبورد)' : 'Typewriter Clicks'}
                        </span>
                        <span className="text-slate-500">{volumes.keyboard}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={volumes.keyboard}
                        onChange={(e) => handleAdjustVolume("keyboard", Number(e.target.value))}
                        className={`w-full accent-amber-500 cursor-pointer h-1 rounded bg-slate-900`}
                        style={{ accentColor: accentColorHex() }}
                      />
                    </div>

                    {/* Channel 2: Rain ambience */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <CloudRain className="w-3.5 h-3.5 text-[#3b82f6]" />
                          {language === 'ar' ? 'صوت المطر الهادئ بالخلفية' : 'Chill Ambient Rain'}
                        </span>
                        <span className="text-slate-500">{volumes.rain}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={volumes.rain}
                        onChange={(e) => handleAdjustVolume("rain", Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer h-1 rounded bg-slate-900"
                        style={{ accentColor: accentColorHex() }}
                      />
                    </div>

                    {/* Channel 3: Crickets chirping loops */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-[#10b981]" />
                          {language === 'ar' ? 'صرير جندب المساء الدافئ' : 'Night Crickets Loop'}
                        </span>
                        <span className="text-slate-500">{volumes.crickets}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={volumes.crickets}
                        onChange={(e) => handleAdjustVolume("crickets", Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer h-1 rounded bg-slate-900"
                        style={{ accentColor: accentColorHex() }}
                      />
                    </div>

                    {/* Channel 4: Nostalgic synth pads chord progressions */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#f59e0b]" />
                          {language === 'ar' ? 'نبات السنث الملحنية (Pads)' : 'Nostalgic Chord Pads'}
                        </span>
                        <span className="text-slate-500">{volumes.lofiPad}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={volumes.lofiPad}
                        onChange={(e) => handleAdjustVolume("lofiPad", Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer h-1 rounded bg-slate-900"
                        style={{ accentColor: accentColorHex() }}
                      />
                    </div>

                    {/* Channel 5: Drum Beats master gain */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Gamepad2 className="w-3.5 h-3.5 text-[#ef4444]" />
                          {language === 'ar' ? 'مستوى صوت الكيك والسنير الدائري' : 'Drums Sequencer Mix'}
                        </span>
                        <span className="text-slate-500">{volumes.drums}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={volumes.drums}
                        onChange={(e) => handleAdjustVolume("drums", Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer h-1 rounded bg-slate-900"
                        style={{ accentColor: accentColorHex() }}
                      />
                    </div>

                  </div>
                </div>

                {/* Helpful Instruction Note */}
                <div className="p-2 border border-slate-900 bg-slate-950/60 rounded-xl text-[9px] text-slate-500 leading-normal text-center font-arabic">
                  {language === 'ar' 
                    ? "✓ عند تنشيط الصوت، تفاعل مع الكيبورد (بالكتابة) لتوليد نغمات كليك ممتعة وموجات دائرية فورية على الشاشة."
                    : "✓ After ignition, press keys globally to play real-time typewriter click tones and spawn visual ring waves on screen."}
                </div>

              </div>
            )}
            
          </div>

        </div>
      )}

    </div>
  );
};
