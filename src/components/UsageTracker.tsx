import { useState, useEffect } from "react";
import { Activity, Zap } from "lucide-react";

export default function UsageTracker() {
  const [tokens, setTokens] = useState(0);

  useEffect(() => {
    const update = () => {
      setTokens(Number(localStorage.getItem("token_usage") || 0));
    };
    update();
    const interval = setInterval(update, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold text-zinc-300 flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-zinc-500" />
        Token Engine
      </h3>
      
      <div className="space-y-4">
        <div className="flex justify-between items-end border-b border-zinc-800/50 pb-4">
           <div>
             <p className="text-xs text-zinc-500 font-medium mb-1">Total Consumption</p>
             <p className="text-2xl font-bold text-white font-mono tracking-tight">
               {tokens.toLocaleString()}
             </p>
           </div>
           <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl relative shadow-sm">
             <div className="absolute inset-0 bg-indigo-500/20 blur-md rounded-xl animate-pulse" />
             <Zap className="w-4 h-4 text-indigo-400 relative z-10" />
           </div>
        </div>
        
        <div className="grid grid-cols-7 gap-1.5 h-8 items-end opacity-60 px-1">
           {[40, 70, 90, 30, 55, 80, 45].map((h, i) => (
             <div key={i} style={{ height: `${h}%` }} className="bg-indigo-500/40 rounded-t-sm hover:bg-indigo-400 transition-colors" />
           ))}
        </div>
      </div>
    </div>
  );
}

