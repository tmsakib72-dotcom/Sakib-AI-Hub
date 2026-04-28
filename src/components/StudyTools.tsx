import { useState } from "react";
import { BookOpen, HelpCircle, FileText, Languages, ChevronRight, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StudyToolsProps {
  onExecute: (prompt: string) => void;
  isLoading: boolean;
}

export default function StudyTools({ onExecute, isLoading }: StudyToolsProps) {
  const [isOpen, setIsOpen] = useState(true);

  const tools = [
    { 
      id: "summary", 
      label: "Quick Summary", 
      icon: <FileText className="w-3.5 h-3.5" />, 
      prompt: "Summarize the key points of the current topic or my last input concisely.",
      desc: "Instant gist"
    },
    { 
      id: "bangla", 
      label: "Bangla & English Notes", 
      icon: <Languages className="w-3.5 h-3.5" />, 
      prompt: "Create simple study notes for my last topic in both Bangla and English.",
      desc: "Bilingual prep"
    },
    { 
      id: "quiz", 
      label: "Generate 10 Qs", 
      icon: <HelpCircle className="w-3.5 h-3.5" />, 
      prompt: "Create 10 important questions with answers from the current topic.",
      desc: "Test yourself"
    },
    { 
      id: "revision", 
      label: "Next Revision", 
      icon: <Zap className="w-3.5 h-3.5" />, 
      prompt: "Tell me what specific sub-topics I should revise next based on my input.",
      desc: "Pathfinder"
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-zinc-500" />
          Study Terminal
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => onExecute(tool.prompt)}
            disabled={isLoading}
            className="group flex items-center justify-between p-3.5 bg-zinc-900/50 border border-zinc-800/80 rounded-xl hover:bg-zinc-800 hover:border-zinc-700 transition-all disabled:opacity-50 text-left shadow-sm backdrop-blur-sm relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/5 transition-colors" />
            <div className="flex items-center gap-3 relative z-10">
              <div className="p-2 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20 transition-all shadow-sm">
                {tool.icon}
              </div>
              <div>
                <p className="text-[13px] font-semibold text-zinc-300 group-hover:text-white transition-colors">{tool.label}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">{tool.desc}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-colors relative z-10" />
          </button>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-zinc-800/50">
         <p className="text-[11px] font-medium text-zinc-500 text-center uppercase tracking-widest">
           Focused on Class 8 Excellence
         </p>
      </div>
    </div>
  );
}

