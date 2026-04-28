import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Copy, BookOpen, Terminal, CheckCircle2, ChevronRight, X } from "lucide-react";

interface Prompt {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
}

export default function PromptLibrary() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPrompt, setNewPrompt] = useState({ title: "", content: "", category: "General" });
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('prompt_library');
    if (saved) {
      try { setPrompts(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  const savePrompts = (updated: Prompt[]) => {
    setPrompts(updated);
    localStorage.setItem('prompt_library', JSON.stringify(updated));
  };

  const handleAdd = () => {
    if (!newPrompt.title || !newPrompt.content) return;
    const prompt: Prompt = {
      id: crypto.randomUUID(),
      ...newPrompt,
      createdAt: new Date().toISOString()
    };
    savePrompts([prompt, ...prompts]);
    setNewPrompt({ title: "", content: "", category: "General" });
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    savePrompts(prompts.filter(p => p.id !== id));
  };

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopyFeedback(id);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-zinc-500" />
          Prompt Vault
        </h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="p-1.5 text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-lg transition-all active:scale-95 shadow-sm"
        >
          {isAdding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="mb-4 space-y-3 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/80 backdrop-blur-sm"
          >
            <input 
              placeholder="Prompt Title"
              value={newPrompt.title}
              onChange={e => setNewPrompt({...newPrompt, title: e.target.value})}
              className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-3 py-2.5 text-[13px] font-medium text-zinc-300 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-600"
            />
            <textarea 
              placeholder="Prompt content..."
              value={newPrompt.content}
              onChange={e => setNewPrompt({...newPrompt, content: e.target.value})}
              rows={3}
              className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-3 py-2.5 text-[13px] text-zinc-400 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 resize-none h-24 transition-all placeholder:text-zinc-600"
            />
            <button 
              onClick={handleAdd}
              disabled={!newPrompt.title || !newPrompt.content}
              className="w-full py-2 bg-indigo-500 text-white rounded-xl text-[13px] font-semibold hover:bg-indigo-400 disabled:opacity-50 disabled:hover:bg-indigo-500 transition-colors shadow-sm"
            >
              Save Prompt
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
        {prompts.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-zinc-800/80 rounded-2xl bg-zinc-900/20 backdrop-blur-sm mt-2">
             <BookOpen className="w-6 h-6 text-zinc-600 mx-auto mb-3" />
             <p className="text-xs text-zinc-500 font-medium">Vault is empty</p>
          </div>
        ) : (
          prompts.map((prompt) => (
            <motion.div
              key={prompt.id}
              layout
              className="p-3.5 bg-zinc-900/50 border border-zinc-800/80 rounded-xl hover:bg-zinc-800 hover:border-zinc-700 transition-all group relative cursor-pointer shadow-sm backdrop-blur-sm overflow-hidden"
              onClick={() => handleCopy(prompt.content, prompt.id)}
            >
              <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/5 transition-colors" />
              <div className="flex justify-between items-center mb-1.5 relative z-10">
                <h3 className="font-semibold text-[13px] text-zinc-300 group-hover:text-white transition-colors truncate pr-8">{prompt.title}</h3>
                <div className="flex items-center gap-2">
                   <AnimatePresence>
                     {copyFeedback === prompt.id && (
                       <motion.span 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 flex items-center gap-1 bg-emerald-400/10 px-2 py-0.5 rounded-full"
                       >
                         <CheckCircle2 className="w-3 h-3" />
                         COPIED
                       </motion.span>
                     )}
                   </AnimatePresence>
                   <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                </div>
              </div>
              <p className="text-xs text-zinc-500 line-clamp-1 relative z-10 group-hover:text-zinc-400 transition-colors">{prompt.content}</p>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleDelete(prompt.id); }}
                className="absolute -top-2 -right-2 p-1.5 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all shadow-md z-20"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

