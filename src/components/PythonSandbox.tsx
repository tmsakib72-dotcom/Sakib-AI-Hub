import { useState } from "react";
import { motion } from "motion/react";
import { Terminal, Play, RotateCcw, ShieldCheck } from "lucide-react";

export default function PythonSandbox() {
  const [code, setCode] = useState("print('Hello Sakib!')\n# Class 8 Math Problem\nx = 10\ny = 20\nprint(f'The sum is {x+y}')");
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runCode = () => {
    setIsRunning(true);
    setOutput(["[SYSTEM] Initializing Python Virtual Environment...", "[SYSTEM] Running script..."]);
    
    // Simulate execution
    setTimeout(() => {
      const logs = ["[OUTPUT] Starting execution..."];
      
      // Simple mock logic: look for print()
      const lines = code.split('\n');
      lines.forEach(line => {
        if (line.includes('print(')) {
          const match = line.match(/print\(['"](.+)['"]\)/);
          if (match) logs.push(`>>> ${match[1]}`);
          else logs.push(`>>> [Evaluating expression...]`);
        }
      });
      
      if (logs.length === 1) logs.push(">>> No print statements detected.");
      logs.push("[SYSTEM] Finished. Exit Code: 0");
      
      setOutput(logs);
      setIsRunning(false);
    }, 1500);
  };

  const clear = () => {
    setOutput([]);
    setCode("");
  };

  return (
    <div className="space-y-4">
      <div className="bg-black rounded-xl border border-zinc-800 overflow-hidden shadow-2xl relative group h-[280px]">
        <div className="bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-4 py-1.5">
           <div className="flex gap-1.5">
             <div className="w-2 h-2 rounded-full bg-zinc-800" />
             <div className="w-2 h-2 rounded-full bg-zinc-800" />
             <div className="w-2 h-2 rounded-full bg-zinc-800" />
           </div>
           <span className="text-[9px] text-zinc-600 font-mono tracking-tighter">main.py</span>
        </div>
        
        <div className="relative flex h-full">
          <div className="w-10 bg-zinc-900/50 border-r border-zinc-900 text-zinc-700 text-[9px] font-mono p-3 select-none leading-relaxed text-right pr-2">
            {code.split('\n').map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="flex-1 bg-transparent p-3 text-zinc-300 font-mono text-[11px] focus:outline-none resize-none leading-relaxed overflow-y-auto custom-scrollbar h-full"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button
          onClick={runCode}
          disabled={isRunning || !code}
          className="flex-1 py-2 bg-zinc-100 text-black font-bold rounded-lg text-xs hover:bg-white transition-all flex items-center justify-center gap-2 uppercase tracking-widest disabled:opacity-50"
        >
          <Play className={`w-3.5 h-3.5 ${isRunning ? 'animate-pulse' : ''}`} />
          Run
        </button>
      </div>

      <div className="bg-[#09090b] rounded-xl border border-zinc-800 p-4 flex flex-col gap-3 font-mono h-[140px]">
         <div className="flex items-center justify-between text-[9px] text-zinc-600 uppercase tracking-widest border-b border-zinc-900 pb-2">
           <span>Console</span>
           <ShieldCheck className="w-3 h-3" />
         </div>
         <div className="flex-1 overflow-y-auto space-y-1.5 text-[10px] custom-scrollbar">
           {output.length === 0 ? (
             <p className="text-zinc-800 italic">Ready for instruction...</p>
           ) : (
             output.map((line, i) => (
               <div key={i} className={`
                 ${line.startsWith('[SYSTEM]') ? 'text-zinc-600' : ''}
                 ${line.startsWith('>>>') ? 'text-brand' : ''}
                 ${line.startsWith('[OUTPUT]') ? 'text-zinc-500' : ''}
               `}>
                 {line}
               </div>
             ))
           )}
           {isRunning && (
             <div className="text-brand/60 animate-pulse">BUSY...</div>
           )}
         </div>
      </div>
    </div>
  );
}
