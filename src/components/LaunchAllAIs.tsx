import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Layers, CheckCircle2, Circle, Loader2, Sparkles, LayoutGrid, BrainCircuit } from "lucide-react";
import axios from "axios";

const AI_CONFIG = [
  { id: "gpt", name: "ChatGPT", base: "https://chatgpt.com/?q=", api: "/api/ai/openai", color: "text-emerald-500" },
  { id: "gemini", name: "Gemini", base: "https://gemini.google.com/app?q=", color: "text-blue-500" }
];

export default function LaunchAllAIs() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"web" | "direct">("web");
  const [selected, setSelected] = useState<string[]>(["gpt", "gemini"]);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [responses, setResponses] = useState<Record<string, string>>({});

  const toggleAI = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
  };

  const launchWeb = () => {
    if (!query) return;
    const active = AI_CONFIG.filter(ai => selected.includes(ai.id));
    active.forEach((ai, idx) => {
      setTimeout(() => {
        window.open(ai.base + encodeURIComponent(query), '_blank');
      }, idx * 300);
    });
  };

  const launchDirect = async () => {
    if (!query) return;
    setResponses({});
    const active = AI_CONFIG.filter(ai => selected.includes(ai.id));
    
    active.forEach(async (ai) => {
      if (ai.id === 'gemini') return; // Gemini usually handled separately in this app or we can add a route
      
      setLoading(prev => ({ ...prev, [ai.id]: true }));
      try {
        let payload = {};
        if (ai.id === 'gpt') {
          payload = { model: "gpt-4o-mini", messages: [{ role: "user", content: query }] };
        }

        const res = await axios.post(ai.api!, payload);
        const text = res.data.choices[0].message.content;
        setResponses(prev => ({ ...prev, [ai.id]: text }));
      } catch (err: any) {
        setResponses(prev => ({ ...prev, [ai.id]: `Error: ${err.response?.data?.error || "Connection failed. Please ensure API key is set in Settings."}` }));
      } finally {
        setLoading(prev => ({ ...prev, [ai.id]: false }));
      }
    });
  };

  return (
    <div className="glass-morphism p-6 md:p-8 rounded-2xl bg-zinc-900/40 border-zinc-800 border">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand/10 rounded-xl teal-glow">
            <Layers className="w-5 h-5 text-brand" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">AI Orchestrator</h2>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Parallel Intelligence Engine</p>
          </div>
        </div>

        <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
           <button 
             onClick={() => setMode("web")}
             className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'web' ? 'bg-zinc-800 text-brand' : 'text-zinc-600 hover:text-zinc-400'}`}
           >
             Web Tabs
           </button>
           <button 
             onClick={() => setMode("direct")}
             className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'direct' ? 'bg-zinc-800 text-brand' : 'text-zinc-600 hover:text-zinc-400'}`}
           >
             Integrated
           </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {AI_CONFIG.map(ai => {
          const isActive = selected.includes(ai.id);
          return (
            <button
              key={ai.id}
              onClick={() => toggleAI(ai.id)}
              className={`p-2.5 rounded-xl border transition-all flex flex-col items-center gap-2 group ${isActive ? 'bg-zinc-800/50 border-brand/40 teal-glow' : 'bg-transparent border-zinc-800 hover:border-zinc-700'}`}
            >
              <div className="w-full flex justify-end">
                {isActive ? <CheckCircle2 className="w-3 h-3 text-brand" /> : <Circle className="w-3 h-3 text-zinc-800" />}
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-tighter ${isActive ? 'text-zinc-200' : 'text-zinc-600'}`}>{ai.name}</span>
              <div className={`h-0.5 w-4 rounded-full ${isActive ? 'bg-brand' : 'bg-transparent'}`} />
            </button>
          )
        })}
      </div>

      <div className="relative mb-8 group">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={mode === 'web' ? "Open multiple tabs with this query..." : "Harvest responses from all selected AIs simultaneously..."}
          className="w-full bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 text-sm focus:outline-none focus:border-brand transition-all min-h-[160px] resize-none font-mono text-zinc-300 placeholder:text-zinc-700 shadow-inner"
        />
        <div className="absolute bottom-4 right-4 flex gap-3">
           <button
            onClick={mode === 'web' ? launchWeb : launchDirect}
            disabled={!query || selected.length === 0}
            className="px-8 py-3 bg-zinc-100 text-black font-black rounded-xl text-xs hover:bg-white transition-all shadow-xl flex items-center justify-center gap-3 uppercase tracking-[0.1em] disabled:opacity-30"
          >
            {Object.values(loading).some(v => v) ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === 'web' ? <LayoutGrid className="w-4 h-4" /> : <BrainCircuit className="w-4 h-4" />}
            {mode === 'web' ? 'Explode View' : 'Sync Engines'}
          </button>
        </div>
      </div>
      
      <AnimatePresence>
        {Object.keys(responses).length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-brand animate-pulse" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Harvested Intelligence</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {Object.entries(responses).map(([id, text]) => {
                 const ai = AI_CONFIG.find(a => a.id === id);
                 return (
                   <div key={id} className="p-4 bg-black/40 rounded-xl border border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                         <span className={`text-[10px] font-bold uppercase tracking-widest ${ai?.color}`}>{ai?.name}</span>
                         <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-mono whitespace-pre-wrap max-h-[300px] overflow-y-auto custom-scrollbar">
                        {text}
                      </p>
                   </div>
                 )
               })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

