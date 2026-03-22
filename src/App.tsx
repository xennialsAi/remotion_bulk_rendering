import React, { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import { 
  Youtube, 
  Github, 
  FileCode, 
  Upload, 
  Play, 
  Download, 
  Share2, 
  Pause,
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Cpu, 
  Video as VideoIcon, 
  Terminal,
  Layers,
  Settings,
  Zap,
  Package,
  ChevronRight,
  ShieldCheck,
  Maximize2,
  MoreVertical,
  BookOpen,
  Code2,
  Palette,
  Sparkles,
  Wand2,
  Image as ImageIcon,
  History,
  Info,
  Eye,
  X,
  MousePointerClick
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Player, PlayerRef } from "@remotion/player";
import { Video, useCurrentFrame, useVideoConfig } from "remotion";
import { GoogleGenAI } from "@google/genai";
import { ComparisonSandbox } from './ComparisonSandbox';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

type TabType = "input" | "analyze" | "render" | "sandbox" | "docs" | "assets" | "automation" | "styles";
type DocType = "README.md" | "AGENTS.md" | "DESIGN.md" | "visual-styles.md";
type RenderStatus = "idle" | "rendering" | "completed";

interface AnalysisResult {
  errors: number;
  suggestions: string[];
  dependencies: string[];
}

interface GlobalAsset {
  id?: string;
  name: string;
  path: string;
  size: number;
  type: "prompt" | "model_config" | "code" | "image" | "video";
}

interface BulkJob {
  jobId: string;
  status: string;
  videoUrl?: string;
  config?: {
    resolution: string;
    fps: number;
    duration: number;
  };
}

interface BulkImage {
  id: string;
  url: string;
  prompt: string;
}

interface AutomatedTask {
  status: string;
  message: string;
  nextRun: string;
  lastResult?: {
    type: string;
    url: string;
    timestamp: string;
  };
}

interface VideoMetadata {
  id: string;
  resolution: string;
  duration: string;
  encoding: string;
  size: string;
  bitrate: string;
}

// --- Components ---

export const RemotionVideo: React.FC<{ src: string, isImage?: boolean, playerRef?: any }> = ({ src, isImage, playerRef }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  
  const progress = (frame / durationInFrames) * 100;

  return (
    <div className="w-full h-full bg-zinc-950 flex items-center justify-center relative overflow-hidden group/video">
      {isImage ? (
        <img 
          src={src} 
          className="w-full h-full object-contain" 
          referrerPolicy="no-referrer" 
          alt="Rendered content"
        />
      ) : (
        <Video 
          src={src} 
          className="w-full h-full" 
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: 'contain',
            display: 'block'
          }} 
        />
      )}
      
      {/* Dynamic Overlays */}
      <div className="absolute top-8 left-8 flex items-center gap-3 z-10">
        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
        <span className="text-white font-mono text-sm font-bold tracking-widest uppercase drop-shadow-lg">REC // OPAL-V4</span>
      </div>
      
      <div className="absolute bottom-8 left-8 font-mono text-white/70 text-[10px] space-y-1 drop-shadow-lg z-10">
        <p>RESOLUTION: 3840x2160</p>
        <p>ENCODING: H.264 / PRORES</p>
        <p>BITRATE: 45.2 MBPS</p>
      </div>

      <div className="absolute top-8 right-8 font-mono text-white/70 text-[10px] text-right drop-shadow-lg z-10">
        <p>{new Date().toLocaleDateString()}</p>
        <p>{new Date().toLocaleTimeString()}</p>
      </div>

      {/* Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_2px,3px_100%] z-20 opacity-30" />

      {/* Custom Controls Overlay */}
      {!isImage && (
        <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover/video:opacity-100 transition-all duration-300 z-30 translate-y-4 group-hover/video:translate-y-0">
          <div className="space-y-4">
            {/* Seek Bar */}
            <div 
              className="h-1.5 w-full bg-white/10 rounded-full cursor-pointer relative overflow-hidden group/seek"
              onClick={(e) => {
                if (playerRef?.current) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const percent = x / rect.width;
                  const targetFrame = Math.floor(percent * durationInFrames);
                  playerRef.current.seekTo(targetFrame);
                }
              }}
            >
              <div 
                className="absolute top-0 left-0 h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-100" 
                style={{ width: `${progress}%` }}
              />
            </div>
            
            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => {
                    if (playerRef?.current) {
                      if (playerRef.current.isPlaying()) {
                        playerRef.current.pause();
                      } else {
                        playerRef.current.play();
                      }
                    }
                  }}
                  className="text-white hover:text-emerald-400 transition-all transform hover:scale-110 active:scale-95"
                >
                  {playerRef?.current?.isPlaying() ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
                </button>
                
                <div className="text-white/70 font-mono text-[11px] tracking-widest flex items-center gap-2">
                  <span className="text-emerald-400">{(frame / fps).toFixed(2)}s</span>
                  <span className="text-white/20">/</span>
                  <span>{(durationInFrames / fps).toFixed(2)}s</span>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="px-2 py-1 bg-white/5 rounded border border-white/10 text-[9px] font-mono text-white/50 uppercase tracking-tighter">
                  {fps} FPS
                </div>
                <button className="text-white/40 hover:text-white transition-colors">
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Card = ({ children, className, title, icon: Icon }: { children: React.ReactNode, className?: string, title?: string, icon?: any }) => (
  <div className={cn("bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden backdrop-blur-sm", className)}>
    {title && (
      <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/80">
        <div className="flex items-center gap-3">
          {Icon && <Icon className="w-5 h-5 text-emerald-400" />}
          <h3 className="font-semibold text-zinc-100 tracking-tight">{title}</h3>
        </div>
        <MoreVertical className="w-4 h-4 text-zinc-500 cursor-pointer hover:text-zinc-300 transition-colors" />
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

const Badge = ({ children, variant = "default" }: { children: React.ReactNode, variant?: "default" | "success" | "warning" | "info" }) => {
  const variants = {
    default: "bg-zinc-800 text-zinc-400 border-zinc-700",
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  };
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border", variants[variant])}>
      {children}
    </span>
  );
};

const Tooltip = ({ children, content }: { children: React.ReactNode, content: string }) => (
  <div className="group relative flex items-center">
    {children}
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-[100]">
      <div className="relative z-50 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-[10px] font-bold text-white shadow-xl border border-zinc-800">
        {content}
      </div>
      <div className="-mt-1 h-2 w-2 rotate-45 bg-zinc-900 border-r border-b border-zinc-800"></div>
    </div>
  </div>
);

const WorkflowInfographic = () => {
  const steps = [
    { icon: Youtube, title: "Input", desc: "URL or Text" },
    { icon: Cpu, title: "Analyze", desc: "AI Processing" },
    { icon: Wand2, title: "Render", desc: "Visual Synthesis" },
    { icon: Package, title: "Sandbox", desc: "Review & Compare" },
  ];

  return (
    <div className="py-12 px-8 bg-zinc-950/30 border border-zinc-800/50 rounded-[2.5rem] backdrop-blur-sm">
      <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent -translate-y-1/2 hidden md:block" />
        
        {steps.map((step, i) => (
          <div key={i} className="relative z-10 flex flex-col items-center text-center group w-full md:w-auto">
            <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 group-hover:border-emerald-500/50 transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.1)] group-hover:-translate-y-1">
              <step.icon className="w-10 h-10 text-emerald-500" />
            </div>
            <h4 className="text-white font-bold mb-2 tracking-tight">{step.title}</h4>
            <p className="text-zinc-500 text-[9px] uppercase tracking-[0.2em] font-medium">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const SelectionDrawer = ({ 
  isOpen, 
  onClose, 
  assets, 
  selected, 
  onSelect 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  assets: GlobalAsset[], 
  selected: { a: GlobalAsset | null, b: GlobalAsset | null },
  onSelect: (slot: 'a' | 'b', asset: GlobalAsset) => void
}) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
        />
        <motion.div 
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          className="fixed top-0 right-0 h-full w-96 bg-zinc-950 border-l border-zinc-800 z-[110] p-8 shadow-2xl flex flex-col"
        >
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Select Assets</h3>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest mt-1">Comparison Library</p>
            </div>
            <button onClick={onClose} className="p-3 hover:bg-zinc-900 rounded-2xl text-zinc-500 hover:text-white transition-all border border-transparent hover:border-zinc-800">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
            {assets.length === 0 && (
              <div className="h-40 flex flex-col items-center justify-center text-center border border-dashed border-zinc-800 rounded-3xl">
                <Package className="w-8 h-8 text-zinc-700 mb-3" />
                <p className="text-xs text-zinc-500">No assets available in library</p>
              </div>
            )}
            {assets.map((asset) => (
              <div key={asset.path} className="group p-4 bg-zinc-900/30 border border-zinc-800 rounded-3xl hover:border-emerald-500/30 transition-all">
                <div className="aspect-video bg-black rounded-2xl mb-4 overflow-hidden relative border border-zinc-800">
                   {asset.path.match(/\.(png|jpg|jpeg|webp|gif)$/i) || asset.type === 'image' ? (
                     <img src={asset.path} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center">
                       <Play className="w-8 h-8 text-zinc-800 group-hover:text-emerald-500/20 transition-colors" />
                     </div>
                   )}
                </div>
                <p className="text-xs font-bold text-zinc-300 truncate mb-4 px-1">{asset.name}</p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => onSelect('a', asset)}
                    className={cn(
                      "py-2.5 rounded-xl text-[10px] font-bold transition-all border uppercase tracking-widest",
                      selected.a?.path === asset.path 
                      ? "bg-emerald-500 text-black border-emerald-500 shadow-lg shadow-emerald-500/20" 
                      : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-600"
                    )}
                  >
                    Set Asset A
                  </button>
                  <button 
                    onClick={() => onSelect('b', asset)}
                    className={cn(
                      "py-2.5 rounded-xl text-[10px] font-bold transition-all border uppercase tracking-widest",
                      selected.b?.path === asset.path 
                      ? "bg-emerald-500 text-black border-emerald-500 shadow-lg shadow-emerald-500/20" 
                      : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-600"
                    )}
                  >
                    Set Asset B
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("input");
  const [isComparisonMode, setIsComparisonMode] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [comparisonAssets, setComparisonAssets] = useState<{ a: GlobalAsset | null, b: GlobalAsset | null }>({ a: null, b: null });
  const [processing, setProcessing] = useState(false);
  const [inputs, setInputs] = useState({ youtube: "", github: "", text: "" });
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [renderStatus, setRenderStatus] = useState<RenderStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [docContent, setDocContent] = useState<string>("");
  const [activeDoc, setActiveDoc] = useState<DocType>("README.md");
  const [globalAssets, setGlobalAssets] = useState<GlobalAsset[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isImageContent, setIsImageContent] = useState(false);
  const [activeMetadata, setActiveMetadata] = useState<VideoMetadata | null>(null);
  const [bulkVideos, setBulkVideos] = useState<BulkJob[]>([]);
  const [bulkImages, setBulkImages] = useState<BulkImage[]>([]);
  const [automatedTasks, setAutomatedTasks] = useState<AutomatedTask[]>([]);
  const [bulkVideoConfig, setBulkVideoConfig] = useState({
    resolution: "1080p",
    fps: 30,
    duration: 10,
    count: 5
  });
  const [remotionSyncing, setRemotionSyncing] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [autoGenerating, setAutoGenerating] = useState(false);
  const [multimodalFile, setMultimodalFile] = useState<File | null>(null);
  const [multimodalPreview, setMultimodalPreview] = useState<string | null>(null);
  const [optimizationSuggestions, setOptimizationSuggestions] = useState<string[]>([]);
  const [promptHistory, setPromptHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem("opal_prompt_history");
    return saved ? JSON.parse(saved) : [];
  });
  const playerRef = useRef<PlayerRef>(null);

  useEffect(() => {
    localStorage.setItem("opal_prompt_history", JSON.stringify(promptHistory));
  }, [promptHistory]);

  const [stylesContent, setStylesContent] = useState<string>(`# Visual Styles Reference

Explore curated visual aesthetics to inspire your next video generation. Click "Refresh Styles" to get the latest AI-generated styles.

## Grit & Shadow
- **Film Noir**: Dramatic shadows, urban grit.
- **Neo-Noir**: Modern dark cities with neon accents.

## High Concept Sci-Fi
- **Space Opera**: Epic space battles and romance.
- **Cyberpunk**: High tech, low life.

## Fantasy
- **High Fantasy**: Magic, monsters, medieval worlds.
- **Studio Ghibli**: Nostalgic, hand-painted nature.
`);

  useEffect(() => {
    if (activeTab === "styles" && stylesContent.includes("Explore curated visual aesthetics")) {
      handleGenerateStyles();
    }
  }, [activeTab]);

  const [generatingStyles, setGeneratingStyles] = useState(false);
  const [appendingStyles, setAppendingStyles] = useState(false);

  useEffect(() => {
    if (activeTab === "docs") {
      fetch(`/api/docs/${activeDoc}`)
        .then(res => {
          if (!res.ok) throw new Error("File not found");
          return res.text();
        })
        .then(setDocContent)
        .catch(() => {
          setDocContent(`# ${activeDoc}\n\nDocumentation content for **${activeDoc}** is currently being generated or is unavailable. Please check back later or sync the global repository.`);
        });
    }
    if (activeTab === "assets") {
      fetch("/api/engine/index")
        .then(res => res.json())
        .then(setGlobalAssets);
    }
  }, [activeTab, activeDoc]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/engine/sync", { method: "POST" });
      const data = await res.json();
      if (data.status === "synced") {
        const indexRes = await fetch("/api/engine/index");
        const indexData = await indexRes.json();
        setGlobalAssets(indexData);
      }
    } catch (err) {
      console.error("Sync failed", err);
    } finally {
      setSyncing(false);
    }
  };

  const handleRemotionSync = async () => {
    setRemotionSyncing(true);
    try {
      const res = await fetch("/api/engine/sync-remotion", { method: "POST" });
      const data = await res.json();
      if (data.status === "synced") {
        const indexRes = await fetch("/api/engine/index");
        const indexData = await indexRes.json();
        setGlobalAssets(indexData);
        
        // Add a temporary success log
        const log = `[${new Date().toLocaleTimeString()}] Remotion assets synced: ${data.count} components loaded.`;
        console.log(log);
      }
    } catch (err) {
      console.error("Remotion sync failed", err);
    } finally {
      setRemotionSyncing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMultimodalFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMultimodalPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAutoGenerate = async () => {
    setAutoGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate a creative and detailed video generation prompt based on a random visual style from the 'Urban' or 'Cinematic' categories. Keep it concise but descriptive.",
      });
      setInputs(prev => ({ ...prev, text: response.text || "" }));
      if (response.text) {
        setPromptHistory(prev => [response.text!, ...prev].slice(0, 10));
      }
    } catch (error) {
      console.error("Auto-generate failed:", error);
    } finally {
      setAutoGenerating(false);
    }
  };

  const handleOptimizePrompt = async () => {
    if (!inputs.text) return;
    setOptimizing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Optimize this video generation prompt for high-quality cinematic results. Return ONLY the optimized prompt and 3 brief suggestions for further improvement. Format: PROMPT: [text] SUGGESTIONS: [s1], [s2], [s3]. Original: ${inputs.text}`,
      });
      
      const text = response.text || "";
      const promptMatch = text.match(/PROMPT:\s*(.*?)(?=\s*SUGGESTIONS:|$)/s);
      const suggestionsMatch = text.match(/SUGGESTIONS:\s*(.*)/s);

      if (promptMatch) {
        const optimized = promptMatch[1].trim();
        setInputs(prev => ({ ...prev, text: optimized }));
        setPromptHistory(prev => [optimized, ...prev].slice(0, 10));
      }
      
      if (suggestionsMatch) {
        setOptimizationSuggestions(suggestionsMatch[1].split(',').map(s => s.trim()));
      }
    } catch (error) {
      console.error("Optimization failed:", error);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerateStyles = async () => {
    setGeneratingStyles(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a comprehensive list of visual styles for video generation in Markdown format. Include categories like "Cinematic", "Animated", "Abstract", "Urban", etc. For each style, provide a brief description. Make it detailed and inspiring.`,
      });
      
      if (response.text) {
        setStylesContent(response.text);
      }
    } catch (error) {
      console.error("Style generation failed:", error);
    } finally {
      setGeneratingStyles(false);
    }
  };

  const handleAppendStyles = async () => {
    setAppendingStyles(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Based on the following list of visual styles, generate 5 NEW and DISTINCT visual styles that are not already present. 
        Format them in Markdown as a new section with a heading "## New AI-Generated Styles" and then a list of styles with descriptions.
        
        Current Styles:
        ${stylesContent}
        
        Return ONLY the new Markdown content to be appended.`,
      });
      
      if (response.text) {
        setStylesContent(prev => prev + "\n\n" + response.text);
      }
    } catch (error) {
      console.error("Style appending failed:", error);
    } finally {
      setAppendingStyles(false);
    }
  };

  const handleAnalyzeMultimodal = async () => {
    if (!multimodalFile) return;
    setProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(multimodalFile);
      });
      const base64Data = await base64Promise;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType: multimodalFile.type } },
            { text: "Analyze this reference asset and suggest a detailed video generation prompt that captures its style, lighting, and composition. Also provide 3 optimization suggestions. Format: PROMPT: [text] SUGGESTIONS: [s1], [s2], [s3]." }
          ]
        }
      });

      const text = response.text || "";
      const promptMatch = text.match(/PROMPT:\s*(.*?)(?=\s*SUGGESTIONS:|$)/s) || { 1: text };
      const suggestionsMatch = text.match(/SUGGESTIONS:\s*(.*)/s);

      const suggestedPrompt = (promptMatch as any)[1]?.trim() || text;
      setInputs(prev => ({ ...prev, text: suggestedPrompt }));
      setPromptHistory(prev => [suggestedPrompt, ...prev].slice(0, 10));
      
      if (suggestionsMatch) {
        setOptimizationSuggestions(suggestionsMatch[1].split(',').map(s => s.trim()));
      }
    } catch (error) {
      console.error("Multimodal analysis failed:", error);
    } finally {
      setProcessing(false);
    }
  };

  const handleYoutubeProcess = async () => {
    if (!inputs.youtube) return;
    setProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze this YouTube URL: ${inputs.youtube}. Suggest a cinematic video generation prompt based on what this video likely contains (e.g., if it's a trailer, tutorial, or vlog). Also provide 3 optimization suggestions. Format: PROMPT: [text] SUGGESTIONS: [s1], [s2], [s3].`,
      });
      
      const text = response.text || "";
      const promptMatch = text.match(/PROMPT:\s*(.*?)(?=\s*SUGGESTIONS:|$)/s);
      const suggestionsMatch = text.match(/SUGGESTIONS:\s*(.*)/s);

      if (promptMatch) {
        const suggested = promptMatch[1].trim();
        setInputs(prev => ({ ...prev, text: suggested }));
        setPromptHistory(prev => [suggested, ...prev].slice(0, 10));
      }
      
      if (suggestionsMatch) {
        setOptimizationSuggestions(suggestionsMatch[1].split(',').map(s => s.trim()));
      }

      setAnalysis({
        errors: 0,
        suggestions: suggestionsMatch ? suggestionsMatch[1].split(',').map(s => s.trim()) : ["Analyze scene transitions", "Match audio mood", "Enhance color grading"],
        dependencies: ["youtube-dl", "ffmpeg", "yt-dlp"]
      });
      setActiveTab("analyze");
    } catch (error) {
      console.error("YouTube processing failed:", error);
    } finally {
      setProcessing(false);
    }
  };

  const handleProcess = async () => {
    setProcessing(true);
    try {
      let analysisData: AnalysisResult;
      
      if (multimodalFile && !inputs.text) {
        // If there's a file but no prompt, analyze the file first
        await handleAnalyzeMultimodal();
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze this video generation request: "${inputs.text || "Generic cinematic video"}". 
        Identify potential technical errors, suggest 3 improvements, and list 4 necessary technical dependencies (e.g. ffmpeg, specific models).
        Format as JSON: {"errors": number, "suggestions": [string, string, string], "dependencies": [string, string, string, string]}`,
        config: { responseMimeType: "application/json" }
      });

      try {
        analysisData = JSON.parse(response.text || "{}");
      } catch (e) {
        analysisData = {
          errors: 0,
          suggestions: ["Optimize encoding", "Add metadata", "Lazy load assets"],
          dependencies: ["ffmpeg", "fluent-ffmpeg", "axios", "lucide-react"]
        };
      }

      setAnalysis(analysisData);
      setActiveTab("analyze");
    } catch (error) {
      console.error("Processing failed:", error);
    } finally {
      setProcessing(false);
    }
  };

  const handleRender = async () => {
    setRenderStatus("rendering");
    setProgress(0);
    
    // Call the real API
    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assets: analysis?.dependencies || [] })
      });
      const data = await res.json();
      
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setRenderStatus("completed");
            selectAsset(data.videoUrl, false, {
              id: data.jobId,
              resolution: "3840x2160",
              duration: "15s",
              encoding: "H.264 / ProRes",
              size: "142.4 MB",
              bitrate: "45.2 Mbps"
            });
            return 100;
          }
          return prev + 10;
        });
      }, 100);
    } catch (err) {
      console.error("Render failed", err);
      setRenderStatus("idle");
    }
  };

  const handleBulkVideo = async () => {
    setProcessing(true);
    try {
      const res = await fetch("/api/bulk/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          count: bulkVideoConfig.count,
          config: {
            resolution: bulkVideoConfig.resolution,
            fps: bulkVideoConfig.fps,
            duration: bulkVideoConfig.duration
          }
        })
      });
      const data = await res.json();
      
      const newJobs: BulkJob[] = data.jobs.map((j: any) => ({
        ...j,
        status: "Queued"
      }));
      
      setBulkVideos(prev => [...newJobs, ...prev]);
      setActiveTab("automation");
      
      // Simulate job starting and completing
      setTimeout(() => {
        setBulkVideos(prev => prev.map(j => 
          newJobs.some(nj => nj.jobId === j.jobId) ? { ...j, status: "Processing" } : j
        ));
        
        setTimeout(() => {
          const completedUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";
          setBulkVideos(prev => prev.map(j => 
            newJobs.some(nj => nj.jobId === j.jobId) ? { 
              ...j, 
              status: "Completed", 
              videoUrl: completedUrl 
            } : j
          ));
          
          // Auto-preview the first completed video in the sandbox
          selectAsset(completedUrl, false, {
            id: `bulk_${Date.now()}`,
            resolution: "1920x1080",
            duration: "10s",
            encoding: "H.264",
            size: "38.2 MB",
            bitrate: "28 Mbps"
          });
        }, 5000);
      }, 2000);
    } catch (err) {
      console.error("Bulk video failed", err);
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkImage = async () => {
    setProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate 5 creative image generation prompts for a cyberpunk theme. Return as a comma-separated list.",
      });
      
      const promptText = response.text || "Cyberpunk city, Neon rain, Cyborg portrait, Flying cars, Digital sunset";
      
      const res = await fetch("/api/bulk/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 5, prompt: promptText })
      });
      const data = await res.json();
      
      setBulkImages(prev => [...data.images, ...prev]);
      
      // Auto-preview the first generated image in the sandbox
      if (data.images.length > 0) {
        selectAsset(data.images[0].url, true, {
          id: data.images[0].id,
          resolution: "800x800",
          duration: "N/A",
          encoding: "PNG",
          size: "1.2 MB",
          bitrate: "N/A"
        });
      } else {
        setActiveTab("automation");
      }
    } catch (err) {
      console.error("Bulk image failed", err);
    } finally {
      setProcessing(false);
    }
  };

  const handleAutomate = async () => {
    try {
      const res = await fetch("/api/automate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedule: "Every hour", task: "Render latest repository changes" })
      });
      const data = await res.json();
      setAutomatedTasks(prev => [...prev, data]);
      
      // Auto-preview the last result in the sandbox if it exists
      if (data.lastResult) {
        selectAsset(
          data.lastResult.url, 
          data.lastResult.type === 'image',
          {
            id: data.id,
            resolution: "1920x1080",
            duration: "10s",
            encoding: "H.264",
            size: "42.5 MB",
            bitrate: "32 Mbps"
          }
        );
      } else {
        setActiveTab("automation");
      }
    } catch (err) {
      console.error("Automation failed", err);
    }
  };

  const selectAsset = (url: string, isImage: boolean, meta: VideoMetadata) => {
    setVideoUrl(url);
    setIsImageContent(isImage);
    setActiveMetadata(meta);
    setActiveTab("sandbox");
  };

  const handleDownload = async () => {
    if (!videoUrl) return;
    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const extension = isImageContent ? 'png' : 'mp4';
      a.download = `opal-render-${Date.now()}.${extension}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("Download failed", err);
      // Fallback to opening in new tab if fetch fails (CORS issues etc)
      window.open(videoUrl, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-emerald-500/30">
      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-0 bottom-0 w-20 bg-zinc-950 border-r border-zinc-900 flex flex-col items-center py-8 gap-8 z-50">
        <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-4">
          <Cpu className="w-7 h-7 text-black" />
        </div>
        
        <nav className="flex flex-col gap-4">
          {[
            { id: "input", icon: Layers, label: "Inputs" },
            { id: "analyze", icon: Terminal, label: "Analyze" },
            { id: "render", icon: VideoIcon, label: "Render" },
            { id: "automation", icon: Zap, label: "Automation" },
            { id: "styles", icon: Palette, label: "Visual Styles" },
            { id: "sandbox", icon: ShieldCheck, label: "Sandbox" },
            { id: "assets", icon: Cpu, label: "Assets" },
            { id: "docs", icon: BookOpen, label: "Docs" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group relative",
                activeTab === item.id ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-600 hover:text-zinc-400 hover:bg-zinc-900"
              )}
            >
              <item.icon className="w-6 h-6" />
              <span className="absolute left-16 px-2 py-1 bg-zinc-800 text-zinc-200 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-zinc-700">
                {item.label}
              </span>
              {activeTab === item.id && (
                <motion.div layoutId="active-pill" className="absolute -left-0.5 w-1 h-6 bg-emerald-500 rounded-full" />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <button className="w-12 h-12 rounded-xl flex items-center justify-center text-zinc-600 hover:text-zinc-400 transition-colors">
            <Settings className="w-6 h-6" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="pl-20 min-h-screen">
        {/* Header */}
        <header className="h-20 border-b border-zinc-900 flex items-center justify-between px-10 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-zinc-100 tracking-tight">Opal Multi-Modal Engine</h1>
            <Badge variant="info">v4.0.2-arch</Badge>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                  U{i}
                </div>
              ))}
            </div>
            <button className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/10">
              <Zap className="w-4 h-4 fill-current" />
              Deploy Engine
            </button>
          </div>
        </header>

        <div className="p-10 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === "input" && (
              <motion.div
                key="input"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                <div className="lg:col-span-2 space-y-8">
                  <Card title="Multi-Modal Input Processing" icon={Layers}>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 space-y-2">
                          <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                            <VideoIcon className="w-4 h-4 text-emerald-500" />
                            Generation Prompt
                          </label>
                          <div className="relative">
                            <textarea 
                              placeholder="Describe your video vision..." 
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:border-emerald-500/50 transition-colors min-h-[120px] resize-none"
                              value={inputs.text}
                              onChange={e => setInputs({...inputs, text: e.target.value})}
                            />
                            <div className="absolute bottom-3 right-3 flex gap-2">
                              <button 
                                onClick={handleOptimizePrompt}
                                disabled={optimizing || !inputs.text}
                                className="p-2 bg-zinc-900 hover:bg-zinc-800 text-amber-400 rounded-lg border border-zinc-800 transition-all disabled:opacity-50"
                                title="Optimize Prompt"
                              >
                                {optimizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                              </button>
                              <button 
                                onClick={handleAutoGenerate}
                                disabled={autoGenerating}
                                className="p-2 bg-zinc-900 hover:bg-zinc-800 text-emerald-400 rounded-lg border border-zinc-800 transition-all disabled:opacity-50"
                                title="Auto-generate Prompt"
                              >
                                {autoGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {optimizationSuggestions.length > 0 && (
                        <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-2">
                          <h4 className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-2">
                            <Zap className="w-3 h-3" />
                            Optimization Suggestions
                          </h4>
                          <ul className="space-y-1">
                            {optimizationSuggestions.map((s, i) => (
                              <li key={i} className="text-xs text-zinc-400 flex items-center gap-2">
                                <div className="w-1 h-1 rounded-full bg-amber-500" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                            <Youtube className="w-4 h-4 text-red-500" />
                            YouTube Source
                          </label>
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="https://youtube.com/watch?v=..." 
                              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:border-emerald-500/50 transition-colors"
                              value={inputs.youtube}
                              onChange={e => setInputs({...inputs, youtube: e.target.value})}
                            />
                            <button 
                              onClick={handleYoutubeProcess}
                              disabled={processing || !inputs.youtube}
                              className="px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-xl border border-zinc-800 transition-all disabled:opacity-50"
                            >
                              {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                            <Github className="w-4 h-4 text-zinc-100" />
                            GitHub Repository
                          </label>
                          <input 
                            type="text" 
                            placeholder="https://github.com/username/repo" 
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:border-emerald-500/50 transition-colors"
                            value={inputs.github}
                            onChange={e => setInputs({...inputs, github: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div 
                          onClick={() => document.getElementById('multimodal-upload')?.click()}
                          className="border-2 border-dashed border-zinc-800 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 hover:border-emerald-500/30 transition-colors cursor-pointer group relative overflow-hidden"
                        >
                          <input 
                            type="file" 
                            id="multimodal-upload" 
                            className="hidden" 
                            accept="image/*,video/*"
                            onChange={handleFileChange}
                          />
                          {multimodalPreview ? (
                            <div className="absolute inset-0">
                              {multimodalFile?.type.startsWith('video') ? (
                                <video src={multimodalPreview} className="w-full h-full object-cover opacity-40" />
                              ) : (
                                <img src={multimodalPreview} className="w-full h-full object-cover opacity-40" referrerPolicy="no-referrer" />
                              )}
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40">
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleAnalyzeMultimodal(); }}
                                  disabled={processing}
                                  className="p-2 bg-emerald-500 text-black rounded-lg hover:bg-emerald-400 transition-all disabled:opacity-50"
                                  title="Analyze Asset with AI"
                                >
                                  {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                                </button>
                                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Change Asset</span>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center group-hover:bg-emerald-500/10 transition-colors">
                                <Upload className="w-6 h-6 text-zinc-500 group-hover:text-emerald-400" />
                              </div>
                              <span className="text-sm font-medium text-zinc-500 group-hover:text-zinc-300">Multimodal Reference</span>
                            </>
                          )}
                        </div>
                        <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 hover:border-emerald-500/30 transition-colors cursor-pointer group">
                          <div className="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center group-hover:bg-emerald-500/10 transition-colors">
                            <FileCode className="w-6 h-6 text-zinc-500 group-hover:text-emerald-400" />
                          </div>
                          <span className="text-sm font-medium text-zinc-500 group-hover:text-zinc-300">Raw Text/Docs</span>
                        </div>
                      </div>

                      <button 
                        onClick={handleProcess}
                        disabled={processing}
                        className="w-full py-4 bg-zinc-100 text-black rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-white transition-all disabled:opacity-50"
                      >
                        {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ChevronRight className="w-5 h-5" />}
                        Initialize Processing Engine
                      </button>
                    </div>
                  </Card>
                </div>

                <div className="space-y-8">
                  {promptHistory.length > 0 && (
                    <Card 
                      title="Prompt History" 
                      icon={History}
                    >
                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-800">
                        {promptHistory.map((p, i) => (
                          <div 
                            key={i} 
                            onClick={() => setInputs(prev => ({ ...prev, text: p }))}
                            className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl text-[10px] text-zinc-500 hover:text-zinc-300 hover:border-emerald-500/30 cursor-pointer transition-all line-clamp-2 font-mono group relative"
                          >
                            {p}
                            <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={() => setPromptHistory([])}
                        className="w-full mt-4 py-2 text-[10px] font-bold text-zinc-600 hover:text-zinc-400 uppercase tracking-widest transition-colors"
                      >
                        Clear History
                      </button>
                    </Card>
                  )}

                  <Card title="Engine Status" icon={Zap}>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-zinc-400">Core Status</span>
                        <Badge variant="success">Operational</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-zinc-400">Memory Usage</span>
                        <span className="text-sm font-mono text-zinc-200">1.2 GB / 8 GB</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-zinc-400">Active Workers</span>
                        <span className="text-sm font-mono text-zinc-200">12 Threads</span>
                      </div>
                      <div className="flex items-center justify-between group relative">
                        <span className="text-sm text-zinc-400 flex items-center gap-1.5">
                          HMR Status
                          <AlertCircle className="w-3 h-3 text-zinc-600 cursor-help" />
                        </span>
                        <Badge variant="warning">Disabled</Badge>
                        <div className="absolute bottom-full left-0 mb-2 w-48 p-2 bg-zinc-800 text-[10px] text-zinc-300 rounded border border-zinc-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                          Vite WebSocket errors are expected in this environment as Hot Module Replacement is disabled by the platform.
                        </div>
                      </div>
                      <div className="pt-4 border-t border-zinc-800 space-y-4">
                        <button 
                          onClick={handleAutoGenerate}
                          disabled={autoGenerating}
                          className="w-full py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-bold hover:bg-emerald-500/20 transition-all flex items-center justify-center gap-2"
                        >
                          {autoGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          Auto-generate Bolt
                        </button>
                        <div>
                          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">Recent Logs</h4>
                          <div className="space-y-2 font-mono text-[10px] text-zinc-500">
                            <p className="text-emerald-500/70">[09:41:12] Engine initialized successfully</p>
                            <p>[09:41:15] Waiting for multi-modal input stream...</p>
                            <p>[09:42:01] Sandbox environment ready</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === "analyze" && (
              <motion.div
                key="analyze"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card title="Errors" icon={AlertCircle} className={analysis?.errors ? "border-red-500/50" : "border-emerald-500/50"}>
                    <div className="text-4xl font-mono font-bold text-center py-4">
                      {analysis?.errors || 0}
                    </div>
                  </Card>
                  <Card title="Suggestions" icon={Zap}>
                    <div className="text-4xl font-mono font-bold text-center py-4 text-amber-400">
                      {analysis?.suggestions?.length || 0}
                    </div>
                  </Card>
                  <Card title="Dependencies" icon={Package}>
                    <div className="text-4xl font-mono font-bold text-center py-4 text-indigo-400">
                      {analysis?.dependencies?.length || 0}
                    </div>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <Card title="Optimization Suggestions" icon={Zap}>
                    <ul className="space-y-3">
                      {analysis?.suggestions.map((s, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-zinc-400 p-3 bg-zinc-950 border border-zinc-900 rounded-xl">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                          {s}
                        </li>
                      ))}
                      {(!analysis || analysis.suggestions.length === 0) && (
                        <li className="text-zinc-500 italic">No suggestions available.</li>
                      )}
                    </ul>
                  </Card>

                  <Card title="Dependency Resolution" icon={Settings}>
                    <div className="space-y-6">
                      <div className="space-y-4">
                        {analysis?.dependencies.map((dep: string) => (
                          <div key={dep} className="flex items-center justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-zinc-900 rounded flex items-center justify-center">
                                <FileCode className="w-4 h-4 text-zinc-400" />
                              </div>
                              <span className="font-mono text-sm text-zinc-200">{dep}</span>
                            </div>
                            <Badge variant="success">Installed</Badge>
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={() => setActiveTab("render")}
                        className="w-full py-4 bg-emerald-500 text-black rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all"
                      >
                        Proceed to Render Module
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === "render" && (
              <motion.div
                key="render"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-3xl mx-auto text-center space-y-12 py-20"
              >
                <div className="space-y-4">
                  <h2 className="text-4xl font-bold text-zinc-100 tracking-tight">Ready for Compilation</h2>
                  <p className="text-zinc-500 max-w-lg mx-auto">
                    All multi-modal assets have been processed and validated. The engine is ready to render the final output.
                  </p>
                </div>

                <div className="relative">
                  <div className="w-64 h-64 mx-auto bg-zinc-900 rounded-full flex items-center justify-center border-4 border-zinc-800 relative overflow-hidden">
                    {renderStatus === "rendering" ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                        <span className="text-2xl font-mono font-bold text-zinc-100">{progress}%</span>
                      </div>
                    ) : (
                      <Play className="w-16 h-16 text-emerald-500 fill-current ml-2" />
                    )}
                    
                    {renderStatus === "rendering" && (
                      <motion.div 
                        className="absolute bottom-0 left-0 right-0 bg-emerald-500/20"
                        initial={{ height: 0 }}
                        animate={{ height: `${progress}%` }}
                      />
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-6">
                  <button 
                    onClick={handleRender}
                    disabled={renderStatus === "rendering"}
                    className="px-12 py-5 bg-zinc-100 text-black rounded-2xl font-black text-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 shadow-2xl shadow-white/10"
                  >
                    {renderStatus === "rendering" ? "RENDERING ENGINE..." : "START RENDER ENGINE"}
                  </button>
                  
                  <div className="flex gap-4">
                    <button 
                      onClick={handleBulkVideo}
                      className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      <Layers className="w-4 h-4" />
                      Bulk Render
                    </button>
                    <button 
                      onClick={handleAutomate}
                      className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      <Zap className="w-4 h-4" />
                      Automate
                    </button>
                  </div>

                  <div className="flex items-center gap-8 text-xs font-bold text-zinc-600 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 4K Resolution</span>
                    <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> H.264 Encoding</span>
                    <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 60 FPS</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "styles" && (
              <motion.div
                key="styles"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Visual Styles Reference</h2>
                    <p className="text-sm text-zinc-500">Explore and auto-generate prompts from curated visual aesthetics.</p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleGenerateStyles}
                      disabled={generatingStyles}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border border-zinc-700 disabled:opacity-50"
                    >
                      {generatingStyles ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4 text-amber-400" />}
                      Refresh Styles
                    </button>
                    <button 
                      onClick={handleAppendStyles}
                      disabled={appendingStyles}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border border-zinc-700 disabled:opacity-50"
                    >
                      {appendingStyles ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-emerald-400" />}
                      Append AI Styles
                    </button>
                    <button 
                      onClick={handleAutoGenerate}
                      disabled={autoGenerating}
                      className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/10 disabled:opacity-50"
                    >
                      {autoGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      Generate Random Style
                    </button>
                  </div>
                </div>

                <Card className="prose prose-invert max-w-none bg-zinc-950/30 border-zinc-800 p-8">
                  <div className="markdown-body">
                    <Markdown>{stylesContent}</Markdown>
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === "sandbox" && (
              <motion.div
                key="sandbox"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                className="flex flex-col gap-6"
              >
                <div className="flex justify-between items-center bg-zinc-900/30 p-4 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
                      <Package className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white tracking-tight">Sandbox</h2>
                      <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">Environment v4.0.2-ARCH</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Tooltip content="Open Asset Library">
                      <button
                        onClick={() => setIsDrawerOpen(true)}
                        className="px-6 py-2.5 rounded-xl font-bold text-xs bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 transition-all flex items-center gap-2 shadow-lg"
                      >
                        <Layers className="w-4 h-4" />
                        Select Assets
                      </button>
                    </Tooltip>
                    <Tooltip content={isComparisonMode ? "Return to single player" : "Compare two assets side-by-side"}>
                      <button
                        onClick={() => setIsComparisonMode(!isComparisonMode)}
                        className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-lg ${
                          isComparisonMode 
                          ? "bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700" 
                          : "bg-emerald-500 text-black hover:bg-emerald-400 shadow-emerald-500/10"
                        }`}
                      >
                        {isComparisonMode ? <ChevronRight className="w-4 h-4 rotate-180" /> : <Zap className="w-4 h-4" />}
                        {isComparisonMode ? "Back to Single View" : "Switch to Comparison Mode"}
                      </button>
                    </Tooltip>
                  </div>
                </div>

                {isComparisonMode ? (
                  <ComparisonSandbox 
                    assetA={comparisonAssets.a || globalAssets[0]} 
                    assetB={comparisonAssets.b || globalAssets[1]} 
                  />
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Main Player Area */}
                    <div className="lg:col-span-9 space-y-6">
                      <Card className="p-0 border-zinc-800 bg-black aspect-video relative group overflow-hidden shadow-2xl shadow-emerald-500/5">
                        {videoUrl ? (
                            <Player
                              ref={playerRef}
                              component={RemotionVideo}
                              inputProps={{ src: videoUrl, isImage: isImageContent, playerRef }}
                              durationInFrames={isImageContent ? 30 : 300}
                              compositionWidth={1920}
                              compositionHeight={1080}
                              fps={30}
                              style={{
                                width: "100%",
                                height: "100%",
                              }}
                              controls={false}
                              autoPlay={true}
                              loop={true}
                              clickToPause={true}
                              doubleClickToFullscreen={true}
                              acknowledgeRemotionLicense={true}
                            />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950">
                            <div className="flex flex-col items-center gap-4">
                              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center backdrop-blur-md border border-emerald-500/20 group-hover:scale-110 transition-transform cursor-pointer">
                                <Play className="w-8 h-8 text-emerald-500/50 fill-current ml-1" />
                              </div>
                              <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">No Active Render</p>
                            </div>
                          </div>
                        )}
                      </Card>

                      {/* Primary Action Bar */}
                      <div className="flex items-center justify-between p-4 bg-zinc-900/30 border border-zinc-800/50 rounded-2xl backdrop-blur-sm">
                        <div className="flex items-center gap-2">
                          <Tooltip content="Reset and start new render">
                            <button 
                              onClick={() => { setRenderStatus("idle"); setActiveTab("render"); }}
                              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border border-zinc-700"
                            >
                              <Play className="w-3.5 h-3.5 text-emerald-400" />
                              Recreate
                            </button>
                          </Tooltip>
                          <Tooltip content="Download final asset">
                            <button 
                              onClick={handleDownload}
                              disabled={!videoUrl}
                              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border border-zinc-700 disabled:opacity-50"
                            >
                              <Download className="w-3.5 h-3.5 text-emerald-400" />
                              Download {isImageContent ? 'Image' : 'MP4'}
                            </button>
                          </Tooltip>
                        </div>
                        <div className="flex items-center gap-2">
                          <Tooltip content="Share to social networks">
                            <button className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-blue-400 rounded-lg transition-all border border-zinc-700">
                              <Share2 className="w-4 h-4" />
                            </button>
                          </Tooltip>
                          <Tooltip content="Verify asset integrity">
                            <button className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-purple-400 rounded-lg transition-all border border-zinc-700">
                              <ShieldCheck className="w-4 h-4" />
                            </button>
                          </Tooltip>
                        </div>
                      </div>
                    </div>

                    {/* Sidebar Controls & Metadata */}
                    <div className="lg:col-span-3 space-y-6">
                      <Card title="Asset Metadata" icon={Info}>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-3">
                            {[
                              { label: "ID", value: activeMetadata?.id || "N/A" },
                              { label: "RESOLUTION", value: activeMetadata?.resolution || "N/A" },
                              { label: "DURATION", value: activeMetadata?.duration || "N/A" },
                              { label: "ENCODING", value: activeMetadata?.encoding || "N/A" },
                              { label: "SIZE", value: activeMetadata?.size || "N/A" },
                              { label: "BITRATE", value: activeMetadata?.bitrate || "N/A" },
                            ].map((item) => (
                              <div key={item.label} className="flex flex-col gap-1 p-2 bg-zinc-950/50 border border-zinc-800/50 rounded-lg">
                                <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-tighter">{item.label}</span>
                                <span className="text-[11px] font-mono text-zinc-300 truncate">{item.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </Card>

                      <Card title="Quick Actions" icon={Zap}>
                        <div className="grid grid-cols-1 gap-2">
                          <button 
                            onClick={handleBulkVideo}
                            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 border border-zinc-700"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            Bulk Render
                          </button>
                          <button 
                            onClick={handleBulkImage}
                            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 border border-zinc-700"
                          >
                            <Palette className="w-3.5 h-3.5" />
                            Bulk Image
                          </button>
                          <button 
                            onClick={handleAutomate}
                            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 border border-zinc-700"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            Automate
                          </button>
                        </div>
                      </Card>

                      <Card title="Distribution" icon={Share2}>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-2">
                            {["Twitter", "LinkedIn", "Facebook", "Instagram"].map(platform => (
                              <button key={platform} className="py-2 px-3 bg-zinc-950 border border-zinc-800 rounded-lg text-[10px] font-bold text-zinc-500 hover:text-zinc-200 hover:border-zinc-700 transition-all">
                                {platform}
                              </button>
                            ))}
                          </div>
                          <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-start gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-500/50 shrink-0 mt-0.5" />
                            <p className="text-[9px] text-emerald-500/60 leading-relaxed">Verified render signature attached. Content integrity guaranteed.</p>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </div>
                )}

                <div className="mt-12">
                  <div className="mb-8 px-4">
                    <h3 className="text-lg font-bold text-white tracking-tight">Platform Workflow</h3>
                    <p className="text-xs text-zinc-500 mt-1">End-to-end visual synthesis pipeline</p>
                  </div>
                  <WorkflowInfographic />
                </div>
              </motion.div>
            )}

            <SelectionDrawer 
              isOpen={isDrawerOpen}
              onClose={() => setIsDrawerOpen(false)}
              assets={globalAssets}
              selected={comparisonAssets}
              onSelect={(slot, asset) => setComparisonAssets(prev => ({ ...prev, [slot]: asset }))}
            />

            {activeTab === "automation" && (
              <motion.div
                key="automation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Automation & Bulk Control</h2>
                    <p className="text-sm text-zinc-500">Manage scheduled tasks and bulk generation jobs.</p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleAutoGenerate}
                      disabled={autoGenerating}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border border-zinc-700 disabled:opacity-50"
                    >
                      {autoGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-emerald-400" />}
                      Auto-generate
                    </button>
                    <button 
                      onClick={handleBulkImage}
                      className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/10"
                    >
                      <Palette className="w-4 h-4" />
                      Bulk Image Gen
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <Card title="Bulk Video Configuration" icon={Settings}>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Resolution</label>
                            <select 
                              value={bulkVideoConfig.resolution}
                              onChange={(e) => setBulkVideoConfig({...bulkVideoConfig, resolution: e.target.value})}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                            >
                              <option value="720p">720p (HD)</option>
                              <option value="1080p">1080p (FHD)</option>
                              <option value="1440p">1440p (QHD)</option>
                              <option value="4K">4K (UHD)</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-zinc-500 uppercase tracking-widest">FPS</label>
                            <select 
                              value={bulkVideoConfig.fps}
                              onChange={(e) => setBulkVideoConfig({...bulkVideoConfig, fps: parseInt(e.target.value)})}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                            >
                              <option value="24">24 FPS</option>
                              <option value="30">30 FPS</option>
                              <option value="60">60 FPS</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Duration (s)</label>
                            <input 
                              type="number"
                              value={bulkVideoConfig.duration}
                              onChange={(e) => setBulkVideoConfig({...bulkVideoConfig, duration: parseInt(e.target.value)})}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Job Count</label>
                            <input 
                              type="number"
                              value={bulkVideoConfig.count}
                              onChange={(e) => setBulkVideoConfig({...bulkVideoConfig, count: parseInt(e.target.value)})}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                            />
                          </div>
                        </div>
                        <button 
                          onClick={handleBulkVideo}
                          className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2"
                        >
                          <VideoIcon className="w-4 h-4" />
                          Initiate Bulk Video Generation
                        </button>
                      </div>
                    </Card>

                    <Card title="Active Bulk Video Jobs" icon={VideoIcon}>
                      <div className="space-y-4">
                        {bulkVideos.length === 0 ? (
                          <p className="text-zinc-500 text-sm italic">No active bulk video jobs.</p>
                        ) : (
                          <>
                            {bulkVideos.map((job, i) => (
                              <div key={i} className="flex items-center justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-zinc-900 rounded flex items-center justify-center">
                                    <VideoIcon className="w-4 h-4 text-emerald-400" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-mono text-zinc-200">{job.jobId}</p>
                                    <div className="flex gap-2 mt-1">
                                      <Badge variant="default">{job.config?.resolution}</Badge>
                                      <Badge variant="default">{job.config?.fps} FPS</Badge>
                                      <Badge variant="default">{job.config?.duration}s</Badge>
                                    </div>
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">{job.status}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {job.videoUrl ? (
                                    <button 
                                      onClick={() => selectAsset(job.videoUrl!, false, {
                                        id: job.jobId,
                                        resolution: "1920x1080",
                                        duration: "10s",
                                        encoding: "H.264",
                                        size: "38.2 MB",
                                        bitrate: "28 Mbps"
                                      })}
                                      className="p-2 bg-emerald-500 text-black rounded-lg hover:bg-emerald-400 transition-all"
                                    >
                                      <Play className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <div className="w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                      <motion.div 
                                        className="h-full bg-emerald-500"
                                        initial={{ width: 0 }}
                                        animate={{ width: job.status === "Processing" ? "45%" : job.status === "Completed" ? "100%" : "0%" }}
                                      />
                                    </div>
                                  )}
                                  <span className="text-[10px] font-mono text-zinc-400">
                                    {job.status === "Processing" ? "45%" : job.status === "Completed" ? "100%" : "0%"}
                                  </span>
                                </div>
                              </div>
                            ))}
                            <button 
                              onClick={() => setBulkVideos([])}
                              className="w-full py-2 text-[10px] font-bold text-zinc-600 hover:text-zinc-400 uppercase tracking-widest transition-colors"
                            >
                              Clear Job History
                            </button>
                          </>
                        )}
                      </div>
                    </Card>

                    <Card title="Bulk Image Gallery" icon={Palette}>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {bulkImages.length === 0 ? (
                          <p className="col-span-full text-zinc-500 text-sm italic">No bulk images generated yet.</p>
                        ) : (
                          bulkImages.map((img, i) => (
                            <div key={i} className="aspect-square rounded-xl overflow-hidden border border-zinc-800 group relative">
                              <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 gap-2">
                                <p className="text-[8px] text-zinc-300 text-center leading-tight">{img.prompt}</p>
                                <button 
                                  onClick={() => selectAsset(img.url, true, {
                                    id: img.id,
                                    resolution: "800x800",
                                    duration: "N/A",
                                    encoding: "PNG",
                                    size: "1.2 MB",
                                    bitrate: "N/A"
                                  })}
                                  className="px-2 py-1 bg-emerald-500 text-black rounded text-[8px] font-bold hover:bg-emerald-400 transition-all"
                                >
                                  View in Sandbox
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </Card>
                  </div>

                  <div className="space-y-6">
                    <Card title="Scheduled Automations" icon={Zap}>
                      <div className="space-y-4">
                        {automatedTasks.length === 0 ? (
                          <p className="text-zinc-500 text-sm italic">No tasks scheduled.</p>
                        ) : (
                          automatedTasks.map((task, i) => (
                            <div key={i} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-3">
                              <div className="flex items-center justify-between">
                                <Badge variant="success">Active</Badge>
                                <span className="text-[10px] font-mono text-zinc-500">NEXT: {new Date(task.nextRun).toLocaleTimeString()}</span>
                              </div>
                              <p className="text-sm text-zinc-200">{task.message}</p>
                              {task.lastResult && (
                                <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
                                      <VideoIcon className="w-4 h-4 text-emerald-500" />
                                    </div>
                                    <div className="space-y-0.5">
                                      <p className="text-[10px] font-bold text-zinc-300">Last Automated Render</p>
                                      <p className="text-[8px] text-zinc-500">{new Date(task.lastResult.timestamp).toLocaleString()}</p>
                                    </div>
                                  </div>
                                  <button 
                                    onClick={() => selectAsset(task.lastResult!.url, task.lastResult!.type === 'image', {
                                      id: `task_${Date.now()}`,
                                      resolution: "1920x1080",
                                      duration: "10s",
                                      encoding: "H.264",
                                      size: "42.5 MB",
                                      bitrate: "32 Mbps"
                                    })}
                                    className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-[10px] font-bold transition-all"
                                  >
                                    View Result
                                  </button>
                                </div>
                              )}
                            </div>
                          ))
                        )}
                        <button 
                          onClick={handleAutomate}
                          className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-colors"
                        >
                          + Add New Automation
                        </button>
                      </div>
                    </Card>

                    <Card title="Remotion Engine" icon={Settings}>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-zinc-400">Library Status</span>
                          <Badge variant="success">Loaded</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-zinc-400">Parallel Renders</span>
                          <span className="text-xs font-mono text-zinc-200">Enabled (x8)</span>
                        </div>
                        <button 
                          onClick={handleRemotionSync}
                          className="w-full py-3 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold hover:bg-emerald-500/5 transition-colors"
                        >
                          Sync Remotion Assets
                        </button>
                      </div>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "assets" && (
              <motion.div
                key="assets"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Global Engine Assets</h2>
                    <p className="text-sm text-zinc-500">System prompts and AI models synced from global repositories.</p>
                  </div>
                  <div className="flex gap-4">
                    <button 
                      onClick={handleSync}
                      disabled={syncing}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border border-zinc-700 disabled:opacity-50"
                    >
                      {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Github className="w-4 h-4" />}
                      Sync Global Repo
                    </button>
                    <button 
                      onClick={handleRemotionSync}
                      disabled={remotionSyncing}
                      className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/10 disabled:opacity-50"
                    >
                      {remotionSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <VideoIcon className="w-4 h-4 fill-current" />}
                      Sync Remotion
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {globalAssets.length === 0 ? (
                    <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-800 rounded-3xl">
                      <Cpu className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                      <p className="text-zinc-500">No assets synced yet. Click "Sync Global Repo" to initialize.</p>
                    </div>
                  ) : (
                    globalAssets.map((asset, idx) => (
                      <Card key={idx} title={asset.name} icon={asset.type === "prompt" ? Terminal : Settings}>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-zinc-500">Type:</span>
                            <Badge variant={asset.type === "prompt" ? "info" : "warning"}>{asset.type}</Badge>
                          </div>
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-zinc-500">Size:</span>
                            <span className="text-zinc-300">{(asset.size / 1024).toFixed(1)} KB</span>
                          </div>
                          <div className="pt-4 border-t border-zinc-800">
                            <p className="text-[10px] text-zinc-600 truncate">{asset.path}</p>
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "docs" && (
              <motion.div
                key="docs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-4 gap-8"
              >
                <div className="lg:col-span-1 space-y-4">
                  <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-4">Documentation</h2>
                  <div className="space-y-1">
                    {[
                      { id: "README.md", label: "Overview", icon: BookOpen },
                      { id: "AGENTS.md", label: "Agent Specs", icon: Code2 },
                      { id: "DESIGN.md", label: "Design System", icon: Palette },
                    ].map(doc => (
                      <button
                        key={doc.id}
                        onClick={() => setActiveDoc(doc.id as any)}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                          activeDoc === doc.id ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"
                        )}
                      >
                        <doc.icon className="w-4 h-4" />
                        {doc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <Card className="prose prose-invert max-w-none prose-emerald prose-sm">
                    <div className="markdown-body">
                      <Markdown>{docContent}</Markdown>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Status Bar */}
      <footer className="fixed bottom-0 left-20 right-0 h-8 bg-zinc-950 border-t border-zinc-900 px-6 flex items-center justify-between z-40">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Engine Live</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3 h-3 text-zinc-600" />
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">No Critical Alerts</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-zinc-600">
          <span>LATENCY: 12ms</span>
          <span>UPTIME: 99.9%</span>
        </div>
      </footer>
    </div>
  );
}
