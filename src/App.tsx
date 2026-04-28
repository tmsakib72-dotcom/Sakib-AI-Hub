import Header from "./components/Header";
import GeminiChat from "./components/GeminiChat";
import AICards from "./components/AICards";
import AIHub from "./components/AIHub";
import UsageTracker from "./components/UsageTracker";
import Notes from "./components/Notes";
import PromptLibrary from "./components/PromptLibrary";
import StudyTools from "./components/StudyTools";
import SettingsModal from "./components/SettingsModal";
import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";
import { PanelLeftClose, PanelLeft, PanelRightClose, PanelRight } from "lucide-react";

export default function App() {
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const triggerPrompt = (prompt: string) => {
    const event = new CustomEvent('trigger-prompt', { detail: prompt });
    window.dispatchEvent(event);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-zinc-300 relative flex flex-col overflow-hidden">
      {/* Background Image */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#030014]">
        {/* The user's uploaded image container */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 opacity-50"
          style={{ backgroundImage: `url('https://storage.googleapis.com/test-bucket-for-gemini-output/1/745e1a14-8f43-441d-b5e1-88894451000b.png')` }}
        />
        
        {/* Dark overlay for UI readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#030014] via-[#030014]/60 to-[#030014]/30 mix-blend-multiply" />
        
        {/* Dynamic mesh gradients for extra vibe */}
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/20 blur-[130px] rounded-full mix-blend-screen animate-[pulse_8s_ease-in-out_infinite]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-fuchsia-600/10 blur-[150px] rounded-full mix-blend-screen animate-[pulse_10s_ease-in-out_infinite]" />
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')] opacity-60" />
        
        {/* Subtle noise texture */}
        <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjAwIDIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZmlsdGVyIGlkPSJub2lzZUZpbHRlciI+CiAgICA8ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iMC42NSIgbnVtT2N0YXZlcz0iMyIgc3RpdGNoVGlsZXM9InN0aXRjaCIvPgogIDwvZmlsdGVyPgogIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNub2lzZUZpbHRlcikiLz4KPC9zdmc+')] mix-blend-overlay" />
      </div>

      <Header onOpenSettings={() => setSettingsOpen(true)} />
      
      <main className="relative z-10 flex-grow flex overflow-hidden w-full max-w-[1800px] mx-auto pt-2">
        {/* Left Sidebar Toggle (Desktop) */}
        <div className="absolute left-6 top-6 z-30 hidden lg:block">
          <button 
            onClick={() => setLeftOpen(!leftOpen)}
            className="p-2 bg-[#09090b]/80 backdrop-blur-md border border-zinc-800/80 text-zinc-400 hover:text-white rounded-lg transition-all shadow-md group"
            title="Toggle Tools"
          >
            {leftOpen ? <PanelLeftClose className="w-4 h-4 group-hover:scale-110 transition-transform" /> : <PanelLeft className="w-4 h-4 group-hover:scale-110 transition-transform" />}
          </button>
        </div>

        {/* Right Sidebar Toggle (Desktop) */}
        <div className="absolute right-6 top-6 z-30 hidden lg:block">
          <button 
            onClick={() => setRightOpen(!rightOpen)}
            className="p-2 bg-[#09090b]/80 backdrop-blur-md border border-zinc-800/80 text-zinc-400 hover:text-white rounded-lg transition-all shadow-md group"
            title="Toggle Vault"
          >
            {rightOpen ? <PanelRightClose className="w-4 h-4 group-hover:scale-110 transition-transform" /> : <PanelRight className="w-4 h-4 group-hover:scale-110 transition-transform" />}
          </button>
        </div>

        <div className="flex w-full h-[calc(100vh-80px)] overflow-hidden px-4 md:px-8 pb-4 gap-4">
          {/* Left Sidebar */}
          <AnimatePresence initial={false}>
            {(leftOpen || !isDesktop) && (
              <motion.aside 
                initial={isDesktop ? { width: 0, opacity: 0 } : false}
                animate={isDesktop ? { width: 320, opacity: 1 } : {}}
                exit={isDesktop ? { width: 0, opacity: 0 } : {}}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className={`${leftOpen ? '' : ''} ${!isDesktop ? 'hidden' : 'flex'} flex-col overflow-hidden bg-[#09090b]/80 backdrop-blur-xl rounded-2xl border border-zinc-800/60 shadow-2xl shrink-0`}
              >
                <div className="flex-grow overflow-y-auto w-[320px] p-5 space-y-6 custom-scrollbar">
                  <StudyTools onExecute={triggerPrompt} isLoading={false} />
                  <PromptLibrary />
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Main Chat Area */}
          <div className="flex-grow flex flex-col bg-[#09090b]/40 backdrop-blur-sm border border-zinc-800/40 rounded-2xl overflow-hidden shadow-2xl min-w-0">
             <GeminiChat 
                leftOpen={leftOpen} 
                setLeftOpen={setLeftOpen} 
                rightOpen={rightOpen} 
                setRightOpen={setRightOpen} 
             />
          </div>

          {/* Right Sidebar */}
          <AnimatePresence initial={false}>
            {(rightOpen || !isDesktop) && (
              <motion.aside 
                initial={isDesktop ? { width: 0, opacity: 0 } : false}
                animate={isDesktop ? { width: 320, opacity: 1 } : {}}
                exit={isDesktop ? { width: 0, opacity: 0 } : {}}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className={`${rightOpen ? '' : ''} ${!isDesktop ? 'hidden' : 'flex'} flex-col overflow-hidden bg-[#09090b]/80 backdrop-blur-xl rounded-2xl border border-zinc-800/60 shadow-2xl shrink-0`}
              >
                <div className="flex-grow overflow-y-auto w-[320px] p-5 space-y-6 custom-scrollbar">
                  <UsageTracker />
                  <Notes />
                  <AIHub />
                  <AICards />
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </main>

      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

