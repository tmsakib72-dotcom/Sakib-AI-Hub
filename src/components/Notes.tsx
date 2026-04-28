import { useState, useEffect } from "react";
import { Database, Save, Trash2, CheckCircle2, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Notes() {
  const [note, setNote] = useState("");
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sakib_notes');
    if (saved) setNote(saved);

    const handleUpdate = () => {
      const updated = localStorage.getItem('sakib_notes');
      if (updated) setNote(updated);
    };
    window.addEventListener('sakib_notes_updated', handleUpdate);
    return () => window.removeEventListener('sakib_notes_updated', handleUpdate);
  }, []);

  const saveNote = () => {
    localStorage.setItem('sakib_notes', note);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const clearNote = () => {
    setNote("");
    localStorage.setItem('sakib_notes', "");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800/40 mb-2">
        <div className="flex items-center gap-2">
           <Database className="w-4 h-4 text-zinc-500" />
           <h2 className="text-xs font-semibold text-zinc-300">Intelligence Vault</h2>
        </div>
        <div className="flex gap-1.5">
          <button onClick={clearNote} className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-all rounded-lg">
            <Trash2 className="w-4 h-4" />
          </button>
          <button onClick={saveNote} className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all rounded-lg">
            <Save className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="relative group">
        <div className="absolute inset-0 bg-indigo-500/5 blur-xl rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Log key insights and session data..."
          className="w-full bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/80 rounded-2xl p-5 text-zinc-300 text-[13px] focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all min-h-[200px] resize-none font-mono leading-relaxed placeholder:text-zinc-600 shadow-sm relative z-10 custom-scrollbar"
        />
        <AnimatePresence>
          {showSaved && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg z-20 backdrop-blur-md shadow-lg"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Saved</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="flex items-center justify-between px-1 pt-1 opacity-70">
        <div className="flex items-center gap-1.5">
           <Shield className="w-3.5 h-3.5 text-zinc-500" />
           <span className="text-[11px] text-zinc-500 font-medium">Local Only</span>
        </div>
        <div className="flex items-center gap-3">
           <div className="h-1.5 w-16 bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500/60 transition-all" style={{ width: `${Math.min(note.length / 5, 100)}%` }} />
           </div>
           <span className="text-[11px] font-mono text-zinc-500">{note.length} B</span>
        </div>
      </div>
    </div>
  );
}

