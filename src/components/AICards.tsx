import { motion } from "motion/react";
import { ExternalLink, Brain, MessageSquare, Globe, Activity } from "lucide-react";

const NODES = [
  { name: "Gemini / Vertex", url: "https://gemini.google.com", color: "text-zinc-300", bg: "bg-zinc-800", icon: Brain },
  { name: "OpenAI / GPT", url: "https://chatgpt.com", color: "text-zinc-300", bg: "bg-zinc-800", icon: MessageSquare },
  { name: "Anthropic / Claude", url: "https://claude.ai", color: "text-zinc-300", bg: "bg-zinc-800", icon: Globe },
];

export default function AICards() {
  const openNode = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
          <Activity className="w-4 h-4 text-zinc-500" />
          Remote Nodes
        </h3>
        <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-bold text-emerald-500 tracking-widest uppercase">Online</span>
        </div>
      </div>
      
      <div className="space-y-2.5">
        {NODES.map((node, index) => (
          <motion.div
            key={node.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => openNode(node.url)}
            className="group flex items-center gap-3 p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 hover:bg-zinc-800 hover:border-zinc-700 cursor-pointer transition-all shadow-sm backdrop-blur-sm relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/5 transition-colors" />
            <div className={`p-2 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 group-hover:text-indigo-400 transition-all relative z-10`}>
              <node.icon className="w-4 h-4" />
            </div>
            <div className="flex-grow relative z-10">
               <p className="text-[13px] font-semibold text-zinc-300 group-hover:text-white transition-colors">{node.name}</p>
               <p className="text-[11px] text-zinc-500 mt-0.5">External link</p>
            </div>
            <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-colors relative z-10" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

