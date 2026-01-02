
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Sparkles, 
  Image as ImageIcon, 
  History, 
  Download, 
  Trash2, 
  Layout, 
  Info, 
  Copy, 
  Check, 
  Maximize2, 
  X,
  RefreshCw,
  Zap,
  Github,
  Palette,
  Eye,
  ZapOff,
  Sliders,
  ChevronDown,
  ChevronUp,
  Wind,
  Target,
  Framer
} from 'lucide-react';
import { geminiService } from './services/geminiService';
import { GeneratedImage, AspectRatio, GenerationState, StyleControls, LOADING_MESSAGES } from './types';

const PROMPT_SUGGESTIONS = [
  "Surreal cosmic jellyfish",
  "Samurai cat neon Tokyo",
  "Macro icy dragon scale",
  "Isometric wizard library",
  "Futuristic mars colony",
  "Liquid gold phoenix"
];

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [styles, setStyles] = useState<StyleControls>({
    artisticIntensity: 75,
    realism: 50,
    stylization: 60
  });

  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    currentMessage: LOADING_MESSAGES[0]
  });

  const galleryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('ruhi_arts_history');
    if (saved) {
      try {
        setImages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ruhi_arts_history', JSON.stringify(images));
  }, [images]);

  const updateLoadingMessage = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * LOADING_MESSAGES.length);
    setState(prev => ({ ...prev, currentMessage: LOADING_MESSAGES[randomIndex] }));
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setState({ 
      isGenerating: true, 
      error: null, 
      currentMessage: LOADING_MESSAGES[0] 
    });

    const messageInterval = setInterval(updateLoadingMessage, 3000);

    // Prompt Engineering based on sliders
    let enhancedPrompt = prompt;
    
    // Artistic Intensity logic
    if (styles.artisticIntensity > 80) enhancedPrompt += ", highly artistic, avant-garde, vibrant expressive colors, masterpiece";
    else if (styles.artisticIntensity < 20) enhancedPrompt += ", simple literal style, direct composition";

    // Realism logic
    if (styles.realism > 80) enhancedPrompt += ", photorealistic, 8k resolution, cinematic lighting, ultra-detailed, sharp focus, professional photography";
    else if (styles.realism < 30) enhancedPrompt += ", digital illustration style, hand-drawn aesthetic, stylized concept art";

    // Stylization logic
    if (styles.stylization > 70) enhancedPrompt += ", intricate ornate details, highly stylized, unique texture patterns";
    else if (styles.stylization < 30) enhancedPrompt += ", clean minimalist aesthetic, smooth surfaces";

    try {
      const imageUrl = await geminiService.generateImage(enhancedPrompt, aspectRatio);
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: imageUrl,
        prompt: prompt, // We store the original prompt for reference
        timestamp: Date.now(),
        aspectRatio: aspectRatio,
        styleSettings: { ...styles }
      };
      setImages(prev => [newImage, ...prev]);
      
      setTimeout(() => {
        galleryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message }));
    } finally {
      clearInterval(messageInterval);
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col items-center selection:bg-indigo-500/30">
      {/* Dynamic Navbar */}
      <nav className="w-full border-b border-white/5 bg-slate-950/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500 blur-md opacity-50 group-hover:opacity-80 transition-opacity"></div>
              <div className="relative p-1.5 md:p-2 bg-indigo-600 rounded-lg md:rounded-xl">
                <Palette size={20} className="text-white md:w-6 md:h-6" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg md:text-xl font-black tracking-tight text-white leading-none">RUHI ARTS</span>
              <span className="hidden md:block text-[10px] font-bold text-indigo-400 tracking-[0.2em]">VISION STUDIO</span>
            </div>
          </div>
          <div className="flex items-center gap-3 md:gap-6">
            <button 
              onClick={() => { if(confirm("Permanently wipe your collection?")) setImages([]); }}
              className="text-[10px] md:text-xs font-bold text-slate-500 hover:text-rose-400 transition-colors flex items-center gap-1.5"
            >
              <ZapOff size={12} className="md:w-3.5 md:h-3.5" /> <span className="hidden sm:inline">WIPE CACHE</span>
            </button>
            <div className="w-px h-6 md:h-8 bg-white/5"></div>
            <a href="https://github.com" target="_blank" className="p-1.5 md:p-2 glass rounded-full hover:bg-white/10 transition-all text-slate-300">
              <Github size={18} className="md:w-5 md:h-5" />
            </a>
          </div>
        </div>
      </nav>

      <main className="w-full max-w-6xl px-4 py-8 md:py-20 space-y-12 md:space-y-32">
        {/* Entrance Section */}
        <section className="flex flex-col items-center space-y-8 md:space-y-12 text-center animate-reveal">
          <div className="space-y-4 md:space-y-6 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 glass rounded-full text-indigo-300 text-[10px] md:text-xs font-bold tracking-widest border border-indigo-500/20">
              <Sparkles size={12} /> NEW: ADVANCED STYLE ENGINE
            </div>
            <h1 className="text-4xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[1.1] md:leading-[0.9]">
              Paint with <br/><span className="gradient-text">Pure Thought.</span>
            </h1>
            <p className="text-slate-400 text-sm md:text-xl font-medium max-w-2xl mx-auto leading-relaxed px-4">
              Now with granular control over artistic intensity, realism, and stylization.
            </p>
          </div>

          <div className="w-full glass rounded-[2rem] md:rounded-[3rem] p-3 md:p-8 shadow-2xl relative animate-reveal stagger-1">
            <div className="relative z-10 space-y-6 md:space-y-8">
              <div className="relative group">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe something impossible..."
                  className="w-full bg-slate-950/60 border border-white/5 rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-10 text-white text-lg md:text-2xl font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/40 outline-none transition-all resize-none min-h-[140px] md:min-h-[200px] placeholder:text-slate-700 shadow-inner"
                  disabled={state.isGenerating}
                />
                <div className="absolute bottom-4 right-4 md:bottom-6 md:right-8 flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-[8px] md:text-[10px] font-black text-slate-500 tracking-widest uppercase bg-black/40 px-3 py-1.5 rounded-full border border-white/5">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                        Ready
                    </div>
                </div>
              </div>

              {/* Advanced Controls Toggle */}
              <div className="w-full">
                <button 
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-xs font-black text-indigo-400 uppercase tracking-widest hover:text-white transition-colors mx-auto"
                >
                  <Sliders size={14} /> 
                  {showAdvanced ? 'Hide Advanced Styles' : 'Advanced Style Controls'}
                  {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>

                {showAdvanced && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 p-6 glass rounded-[2rem] border border-indigo-500/10 animate-reveal">
                    {/* Artistic Intensity */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <Wind size={12} className="text-purple-400" /> Artistic Intent
                        </label>
                        <span className="text-[10px] font-black text-indigo-400">{styles.artisticIntensity}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={styles.artisticIntensity}
                        onChange={(e) => setStyles({...styles, artisticIntensity: parseInt(e.target.value)})}
                        className="w-full h-1.5 bg-slate-900 rounded-full appearance-none cursor-pointer accent-indigo-500"
                        disabled={state.isGenerating}
                      />
                      <p className="text-[8px] text-slate-600 font-bold uppercase tracking-tight">Literal → Abstract</p>
                    </div>

                    {/* Realism */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <Target size={12} className="text-blue-400" /> Realism
                        </label>
                        <span className="text-[10px] font-black text-indigo-400">{styles.realism}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={styles.realism}
                        onChange={(e) => setStyles({...styles, realism: parseInt(e.target.value)})}
                        className="w-full h-1.5 bg-slate-900 rounded-full appearance-none cursor-pointer accent-indigo-500"
                        disabled={state.isGenerating}
                      />
                      <p className="text-[8px] text-slate-600 font-bold uppercase tracking-tight">Illustration → Photo</p>
                    </div>

                    {/* Stylization */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <Framer size={12} className="text-rose-400" /> Stylization
                        </label>
                        <span className="text-[10px] font-black text-indigo-400">{styles.stylization}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={styles.stylization}
                        onChange={(e) => setStyles({...styles, stylization: parseInt(e.target.value)})}
                        className="w-full h-1.5 bg-slate-900 rounded-full appearance-none cursor-pointer accent-indigo-500"
                        disabled={state.isGenerating}
                      />
                      <p className="text-[8px] text-slate-600 font-bold uppercase tracking-tight">Basic → Intricate</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Suggestions - Horizontal Scroll on Mobile */}
              <div className="flex overflow-x-auto md:flex-wrap md:justify-center gap-2 md:gap-3 pb-2 md:pb-0 scrollbar-hide">
                {PROMPT_SUGGESTIONS.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPrompt(suggestion)}
                    className="flex-shrink-0 text-[10px] md:text-xs font-bold px-4 py-2 rounded-full glass-card text-slate-400 hover:text-white transition-all whitespace-nowrap"
                    disabled={state.isGenerating}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <div className="flex flex-col lg:flex-row gap-4 md:gap-8 items-center justify-between border-t border-white/5 pt-6 md:pt-8">
                <div className="flex flex-wrap items-center justify-center gap-2 p-1 bg-slate-950/60 rounded-xl md:rounded-[1.5rem] border border-white/5 w-full lg:w-auto">
                  {(["1:1", "16:9", "9:16", "4:3", "3:4"] as AspectRatio[]).map((ratio) => (
                    <button
                      key={ratio}
                      onClick={() => setAspectRatio(ratio)}
                      className={`flex-1 lg:flex-none px-4 py-2.5 md:px-6 md:py-3 rounded-lg md:rounded-2xl text-[10px] md:text-xs font-black transition-all duration-300 ${
                        aspectRatio === ratio
                          ? "bg-indigo-600 text-white shadow-lg"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                      disabled={state.isGenerating}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={state.isGenerating || !prompt.trim()}
                  className="w-full lg:w-auto px-10 py-4 md:px-12 md:py-5 bg-white text-black rounded-xl md:rounded-3xl font-black text-base md:text-lg flex items-center justify-center gap-3 hover:bg-indigo-400 hover:text-white transition-all duration-500 active:scale-95 disabled:opacity-30 btn-glow"
                >
                  {state.isGenerating ? (
                    <>
                      <RefreshCw size={20} className="animate-spin md:w-6 md:h-6" />
                      <span>Scribing...</span>
                    </>
                  ) : (
                    <>
                      <Zap size={18} fill="currentColor" className="md:w-5 md:h-5" />
                      <span>Ignite Creation</span>
                    </>
                  )}
                </button>
              </div>

              {state.error && (
                <div className="p-4 md:p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl md:rounded-3xl text-rose-300 text-xs md:text-sm font-bold flex items-center gap-3 animate-reveal">
                  <Info size={16} className="flex-shrink-0" />
                  {state.error}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Dynamic Loading Sequence */}
        {state.isGenerating && (
          <div className="flex flex-col items-center gap-6 py-12 animate-reveal">
            <div className="w-16 h-16 md:w-24 md:h-24 relative">
              <div className="absolute inset-0 border-[4px] md:border-[6px] border-indigo-500/10 rounded-full"></div>
              <div className="absolute inset-0 border-[4px] md:border-[6px] border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
            <div className="space-y-2 text-center px-4">
              <h3 className="text-xl md:text-2xl font-black tracking-tight text-white">{state.currentMessage}</h3>
              <p className="text-slate-500 font-bold text-[8px] md:text-[10px] tracking-widest uppercase">Ruhi Neural Engine v2.5</p>
            </div>
            
            <div className="w-full max-w-[200px] md:max-w-sm aspect-square glass rounded-2xl md:rounded-3xl overflow-hidden relative opacity-50">
                <div className="scan-line"></div>
                <div className="flex items-center justify-center h-full text-indigo-500/20">
                    <ImageIcon size={48} className="md:w-16 md:h-16" />
                </div>
            </div>
          </div>
        )}

        {/* Gallery Universe */}
        <section ref={galleryRef} className="space-y-8 md:space-y-12 pb-16 md:pb-32">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-white/5 pb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 glass rounded-xl text-indigo-400">
                <History size={18} className="md:w-6 md:h-6" />
              </div>
              <div>
                <h2 className="text-xl md:text-3xl font-black text-white leading-none">The Archive</h2>
                <p className="hidden md:block text-slate-500 text-[10px] font-bold tracking-wide mt-1 uppercase">Stored Chronologically</p>
              </div>
            </div>
            {images.length > 0 && (
                <div className="glass px-4 py-1.5 rounded-full text-[9px] md:text-[10px] font-black text-slate-400">
                    {images.length} WORKS
                </div>
            )}
          </div>

          {images.length === 0 && !state.isGenerating ? (
            <div className="flex flex-col items-center justify-center py-20 md:py-40 glass rounded-[2rem] md:rounded-[4rem] border border-dashed border-white/10 space-y-4 md:space-y-6 animate-reveal">
              <div className="w-16 h-16 md:w-24 md:h-24 glass rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center text-slate-800 shadow-2xl">
                <ImageIcon size={32} className="md:w-12 md:h-12" />
              </div>
              <div className="text-center space-y-1 px-6">
                <p className="text-white text-base md:text-xl font-bold italic opacity-60">"The canvas is currently empty."</p>
                <p className="text-slate-500 text-xs md:text-sm font-medium">Your artistic journey begins with a prompt.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
              {images.map((img, idx) => (
                <div 
                  key={img.id} 
                  className={`group relative glass-card rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden flex flex-col animate-reveal h-fit`}
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <div className="relative overflow-hidden cursor-pointer" onClick={() => setSelectedImage(img)}>
                    <img 
                      src={img.url} 
                      alt={img.prompt} 
                      className="w-full h-auto object-cover transition-transform duration-1000 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-40 md:opacity-0 group-hover:opacity-80 transition-opacity duration-500" />
                    
                    {/* Floating Controls - Always visible on mobile, hover on desktop */}
                    <div className="absolute top-4 right-4 md:top-6 md:right-6 flex flex-col gap-2 md:opacity-0 group-hover:opacity-100 transition-all duration-500 md:translate-x-4 group-hover:translate-x-0">
                      <button 
                        onClick={(e) => { e.stopPropagation(); copyToClipboard(img.prompt, img.id); }}
                        className="p-2.5 md:p-3.5 glass rounded-xl md:rounded-2xl hover:bg-white hover:text-black transition-all shadow-2xl"
                        title="Extract Prompt"
                      >
                        {copiedId === img.id ? <Check size={16} className="text-green-400 md:w-5 md:h-5" /> : <Copy size={16} className="md:w-5 md:h-5" />}
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedImage(img); }}
                        className="p-2.5 md:p-3.5 glass rounded-xl md:rounded-2xl hover:bg-indigo-600 text-white transition-all shadow-2xl"
                        title="Observe Closely"
                      >
                        <Eye size={16} className="md:w-5 md:h-5" />
                      </button>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-8 md:right-8 flex gap-2 md:opacity-0 group-hover:opacity-100 transition-all duration-500 md:translate-y-4 group-hover:translate-y-0">
                         <button 
                            onClick={(e) => { e.stopPropagation(); downloadImage(img.url, `ruhi-art-${img.id}.png`); }}
                            className="flex-1 py-2 md:py-3 bg-white text-black rounded-lg md:rounded-xl font-black text-[9px] md:text-xs uppercase tracking-widest hover:bg-indigo-400 hover:text-white transition-colors"
                        >
                            <Download size={12} className="inline mr-1.5 md:w-3.5 md:h-3.5" /> Export
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); if(confirm("Remove from collection?")) setImages(prev => prev.filter(i => i.id !== img.id)); }}
                            className="p-2 md:p-3 glass rounded-lg md:rounded-xl text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                        >
                            <Trash2 size={14} className="md:w-4 md:h-4" />
                        </button>
                    </div>
                  </div>

                  <div className="p-4 md:p-8 space-y-4">
                    <p className="text-sm md:text-lg text-slate-200 leading-relaxed font-bold italic line-clamp-2 md:line-clamp-3">
                      "{img.prompt}"
                    </p>
                    {img.styleSettings && (
                      <div className="flex gap-2">
                         <div className="px-2 py-0.5 glass rounded-full text-[7px] font-black text-slate-500 uppercase tracking-widest">
                            A: {img.styleSettings.artisticIntensity}%
                         </div>
                         <div className="px-2 py-0.5 glass rounded-full text-[7px] font-black text-slate-500 uppercase tracking-widest">
                            R: {img.styleSettings.realism}%
                         </div>
                         <div className="px-2 py-0.5 glass rounded-full text-[7px] font-black text-slate-500 uppercase tracking-widest">
                            S: {img.styleSettings.stylization}%
                         </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-3 md:pt-6 border-t border-white/5">
                        <span className="flex items-center gap-1.5 glass-card px-2 py-1 rounded-md text-[8px] md:text-[10px] font-black text-indigo-400 uppercase tracking-tighter">
                          <Layout size={10} className="md:w-3 md:h-3" /> {img.aspectRatio}
                        </span>
                        <span className="text-[8px] md:text-[10px] font-black text-slate-600 tracking-widest uppercase">{new Date(img.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Lightbox: Ruhi Immersive View */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/98 backdrop-blur-2xl flex items-center justify-center p-4 md:p-12 animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <button 
            className="absolute top-4 right-4 md:top-10 md:right-10 p-2.5 md:p-4 glass rounded-full text-white hover:bg-rose-500 transition-all active:scale-90"
            onClick={() => setSelectedImage(null)}
          >
            <X size={24} className="md:w-8 md:h-8" />
          </button>
          
          <div className="max-w-7xl w-full h-full flex flex-col items-center justify-center gap-6 md:gap-10" onClick={e => e.stopPropagation()}>
            <div className="relative group w-full flex justify-center">
                <img 
                  src={selectedImage.url} 
                  alt={selectedImage.prompt} 
                  className="relative max-w-full max-h-[60vh] md:max-h-[75vh] rounded-2xl md:rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/10 object-contain"
                />
            </div>
            
            <div className="glass p-5 md:p-10 rounded-[1.5rem] md:rounded-[3rem] max-w-3xl w-full text-center space-y-4 md:space-y-8 animate-reveal">
              <p className="text-sm md:text-2xl text-white font-black leading-tight italic line-clamp-4 md:line-clamp-none">"{selectedImage.prompt}"</p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-5">
                <button 
                   onClick={() => downloadImage(selectedImage.url, `ruhi-studio-hd-${selectedImage.id}.png`)}
                   className="px-6 py-3 md:px-10 md:py-5 bg-white text-black rounded-xl md:rounded-2xl font-black text-xs md:text-base flex items-center justify-center gap-2 md:gap-3 hover:bg-indigo-500 hover:text-white transition-all"
                >
                  <Download size={18} className="md:w-6 md:h-6" /> DOWNLOAD
                </button>
                <button 
                   onClick={() => copyToClipboard(selectedImage.prompt, 'modal')}
                   className="px-6 py-3 md:px-10 md:py-5 glass rounded-xl md:rounded-2xl font-black text-xs md:text-base flex items-center justify-center gap-2 md:gap-3 text-white hover:bg-white/10 transition-all"
                >
                  {copiedId === 'modal' ? <Check size={18} className="text-green-400 md:w-6 md:h-6" /> : <Copy size={18} className="md:w-6 md:h-6" />}
                  COPY PROMPT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ruhi Arts Footer */}
      <footer className="w-full border-t border-white/5 py-12 md:py-20 bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-8 md:gap-12">
          <div className="flex flex-col items-center gap-3 md:gap-4">
             <div className="p-2 md:p-3 bg-indigo-600 rounded-xl md:rounded-2xl shadow-lg">
                <Palette size={24} className="text-white md:w-8 md:h-8" />
             </div>
             <div className="text-center">
                <h2 className="text-xl md:text-3xl font-black text-white tracking-tighter">RUHI ARTS</h2>
                <p className="text-indigo-400 text-[8px] md:text-xs font-black tracking-[0.4em] uppercase">Built for Visionaries</p>
             </div>
          </div>
          
          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
          
          <div className="flex flex-col items-center w-full gap-4 text-center">
            <p className="text-slate-500 text-[8px] md:text-xs font-bold tracking-widest uppercase px-4">
              Powered by Google Gemini 2.5 Flash
            </p>
            <div className="flex flex-wrap justify-center gap-4 md:gap-10 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-slate-500">
              <a href="#" className="hover:text-indigo-400 transition-colors">Manifesto</a>
              <a href="#" className="hover:text-indigo-400 transition-colors">Safety</a>
              <a href="#" className="hover:text-indigo-400 transition-colors">Lab Docs</a>
            </div>
          </div>
          
          <p className="text-slate-700 text-[8px] md:text-[10px] font-bold tracking-widest uppercase">
            &copy; {new Date().getFullYear()} Ruhi Arts Studio
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
