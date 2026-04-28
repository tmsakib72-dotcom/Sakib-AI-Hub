import { motion } from "motion/react";
import { Zap, Settings } from "lucide-react";

interface HeaderProps {
  onOpenSettings?: () => void;
}

export default function Header({ onOpenSettings }: HeaderProps) {
  return (
    <header className="py-4 px-4 md:px-8 border-b border-zinc-800/50 bg-black/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3"
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer transition-colors hover:bg-zinc-800"
          >
            <Zap className="w-5 h-5 text-zinc-100" />
          </motion.div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-xl font-bold tracking-tight text-white hover:text-zinc-200 transition-colors cursor-pointer">
              Sakib AI Hub
            </h1>
            <p className="text-xs text-zinc-500 font-medium">
              Powered by Google Gemini
            </p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className="flex flex-col items-end gap-2"
        >
          <div className="flex items-center gap-4">
             <span className="text-xs text-zinc-500 font-medium tracking-wide">
               v2.0.4
             </span>
             <motion.button
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               onClick={onOpenSettings}
               className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-200 shadow-sm cursor-pointer hover:bg-zinc-800 transition-colors"
                title="Settings"
             >
               <Settings className="w-4 h-4" />
             </motion.button>
             <motion.div 
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-medium text-zinc-300 shadow-sm cursor-pointer hover:bg-zinc-800 transition-colors"
             >
               S
             </motion.div>
          </div>
        </motion.div>
      </div>
    </header>
  );
}

