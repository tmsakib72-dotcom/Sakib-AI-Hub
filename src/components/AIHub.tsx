import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wrench, Plus, Check, X, Layers, Activity, BrainCircuit } from "lucide-react";

interface DailyTool {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const DEFAULT_TOOLS: DailyTool[] = [
  { id: "growth_lab", name: "Growth Lab", description: "Track daily habits & study", icon: "Activity" },
  { id: "ai_hub", name: "AI Hub", description: "Agent workspace & quick links", icon: "BrainCircuit" },
];

export default function AIHub() {
  const [tools, setTools] = useState<DailyTool[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newToolName, setNewToolName] = useState("");
  const [newToolDesc, setNewToolDesc] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem('sakib_daily_tools');
    if (saved) {
      try { setTools(JSON.parse(saved)); } catch { setTools(DEFAULT_TOOLS); }
    } else {
      setTools(DEFAULT_TOOLS);
    }
  }, []);

  const saveTools = (newTools: DailyTool[]) => {
    setTools(newTools);
    localStorage.setItem('sakib_daily_tools', JSON.stringify(newTools));
  };

  const addTool = () => {
    if (!newToolName.trim() || !newToolDesc.trim()) return;
    const newTool = {
      id: Date.now().toString(),
      name: newToolName.trim(),
      description: newToolDesc.trim(),
      icon: "Layers"
    };
    saveTools([...tools, newTool]);
    setNewToolName("");
    setNewToolDesc("");
    setIsAdding(false);
  };

  const deleteTool = (id: string) => {
    saveTools(tools.filter(t => t.id !== id));
  };

  const getIcon = (iconName: string) => {
    switch(iconName) {
      case 'Activity': return <Activity className="w-4 h-4" />;
      case 'BrainCircuit': return <BrainCircuit className="w-4 h-4" />;
      default: return <Layers className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-zinc-500" />
          My Daily Tools
        </h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-brand/10 text-brand p-1 rounded-md border border-brand/20 hover:bg-brand/20 transition-colors"
        >
          {isAdding ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3 mb-3">
              <input
                value={newToolName}
                onChange={e => setNewToolName(e.target.value)}
                placeholder="Tool Name (e.g. Code Tracker)"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs focus:outline-none focus:border-brand text-zinc-300 placeholder:text-zinc-600"
              />
              <input
                value={newToolDesc}
                onChange={e => setNewToolDesc(e.target.value)}
                placeholder="Short Description"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-[11px] focus:outline-none focus:border-brand text-zinc-300 placeholder:text-zinc-600"
              />
              <button
                onClick={addTool}
                disabled={!newToolName || !newToolDesc}
                className="w-full bg-brand text-white text-[10px] font-bold uppercase tracking-widest py-2 rounded-lg hover:bg-brand/90 disabled:opacity-50 transition-colors flex justify-center items-center gap-1.5"
              >
                <Check className="w-3 h-3" />
                Create Tool
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2.5">
        <AnimatePresence>
          {tools.map((tool) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group flex flex-col p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 hover:border-zinc-700 transition-all shadow-sm backdrop-blur-sm relative"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 group-hover:text-brand transition-colors">
                    {getIcon(tool.icon)}
                  </div>
                  <div>
                    <h4 className="text-[13px] font-semibold text-zinc-300 group-hover:text-white transition-colors">{tool.name}</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{tool.description}</p>
                  </div>
                </div>
                <button 
                  onClick={() => deleteTool(tool.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-zinc-600 hover:text-red-400 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-3 flex gap-2">
                 <button className="flex-1 py-1.5 bg-zinc-950 border border-zinc-800 rounded-md text-[9px] uppercase tracking-wider text-zinc-400 hover:text-zinc-300 hover:border-brand/50 transition-colors">
                    Open Tool
                 </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {tools.length === 0 && (
          <p className="text-center text-[11px] text-zinc-600 py-4">No tools built yet. Build your first one!</p>
        )}
      </div>
    </div>
  );
}
