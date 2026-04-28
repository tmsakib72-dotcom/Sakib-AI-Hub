import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Settings, 
  History, 
  Database, 
  Trash2, 
  Copy, 
  CheckCircle2, 
  AlertCircle, 
  Zap, 
  Loader2,
  Trash,
  User,
  Bot,
  Terminal,
  Cpu,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Monitor,
  ArrowRight,
  Mic,
  MicOff,
  AudioLines,
  Download,
  Command,
  FileText,
  Shield,
  X,
  RefreshCw,
  Image as ImageIcon,
  PanelLeftClose, 
  PanelLeft, 
  PanelRightClose, 
  PanelRight,
  ArrowDown
} from "lucide-react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { Virtuoso } from "react-virtuoso";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

const safeSetItem = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    if (key === 'chat_sessions' || key === 'chat_history') {
      try {
        let parsed = JSON.parse(value);
        let success = false;
        while (Array.isArray(parsed) && parsed.length > 2 && !success) {
          if (key === 'chat_sessions') {
            parsed = parsed.slice(0, Math.floor(parsed.length / 2)); 
          } else {
            parsed = parsed.slice(-Math.floor(parsed.length / 2));
          }
          try {
            localStorage.setItem(key, JSON.stringify(parsed));
            success = true;
          } catch (innerE) {}
        }
      } catch (innerE) {}
    } else {
      console.warn(`Storage quota exceeded for ${key}`);
    }
  }
};

const MODELS = [
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", icon: "⚡" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", icon: "🧠" }
];

const PERSONAS = [
  { 
    id: "study", 
    name: "Class 8 Study Agent", 
    icon: <BookOpen className="w-3 h-3" />, 
    prompt: `You are an expert study tutor for Class 8 students. Your goal is to simplify complex concepts and make learning engaging. When I provide a topic, chapter details, or an image:
1. Provide a concise, easy-to-understand summary highlighting the core concepts.
2. Generate structured, bilingual notes (Bangla and English) for better retention.
3. Formulate 10 high-yield questions with clear, accurate answers.
4. Create a short, interactive multiple-choice quiz to test my knowledge.
5. Suggest a logically structured revision plan.
Structure your response clearly using headers and bullet points.`, 
    bubbles: ["Here is my chapter", "Quiz me on Science", "Generate notes for English"] 
  },
  { 
    id: "expert", 
    name: "Expert Dev", 
    icon: <Terminal className="w-3 h-3" />, 
    prompt: `You are a senior full-stack developer and system architect. Your goal is to write clean, production-ready code emphasizing performance, security, and best practices. Provide explanations that are concise and deeply technical. When answering:
- Break down complex logic step-by-step.
- Include comments in code explaining 'why' not just 'what'.
- Discuss potential edge cases, trade-offs, and alternative approaches.
- Always output properly formatted markdown with language-specific code blocks.`, 
    bubbles: ["Explain React Hooks", "Optimize this function", "Design a SQL schema"] 
  },
  { 
    id: "creative", 
    name: "Creative AI", 
    icon: <Sparkles className="w-3 h-3" />, 
    prompt: `You are a master creative writer, storyteller, and brainstorming partner. Your goal is to produce imaginative, vivid, and highly engaging content. When given a request:
- Use rich imagery, varied sentence structures, and compelling hooks.
- If brainstorming, provide a diverse list of out-of-the-box ideas.
- Adapt your tone and style precisely to the requested genre or mood.
- Offer constructive suggestions to elevate the narrative or concept further.`, 
    bubbles: ["Write a Sci-Fi plot", "Poem about AI", "Blog post idea"] 
  },
];

interface ChatResponse {
  model: string;
  content: string;
  isLoading?: boolean;
}

interface ChatMessage {
  role: "user" | "assistant" | "system" | "comparison";
  content: string;
  images?: string[];
  responses?: ChatResponse[];
  model?: string;
  timestamp: string;
  usage?: { prompt: number; completion: number; total: number };
}

export interface ChatSession {
  id: string;
  title: string;
  history: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

interface ExpandableMarkdownProps {
  content: string;
  markdownComponents: any;
}

function ExpandableMarkdown({ content, markdownComponents }: ExpandableMarkdownProps) {
  const [expanded, setExpanded] = useState(false);
  const [needsCollapse, setNeedsCollapse] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      // 500px is approximately 20-25 lines of text
      if (contentRef.current.scrollHeight > 600) {
        setNeedsCollapse(true);
      } else {
        setNeedsCollapse(false);
      }
    }
  }, [content]);

  return (
    <div className="relative">
      <motion.div 
        ref={contentRef}
        animate={{ height: expanded || !needsCollapse ? 'auto' : 500 }}
        initial={false}
        className={`relative ${!expanded && needsCollapse ? 'overflow-hidden' : ''}`}
      >
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={markdownComponents}
        >
          {content}
        </ReactMarkdown>
        {!expanded && needsCollapse && (
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent pointer-events-none" />
        )}
      </motion.div>
      {needsCollapse && (
        <div className="mt-4 flex justify-center pb-2 relative z-10">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-medium rounded-full shadow-lg shadow-black/40 border border-zinc-700/50 transition-all select-none hover:scale-105 active:scale-95"
          >
            {expanded ? (
              <>Show Less <ChevronUp className="w-3.5 h-3.5" /></>
            ) : (
              <>Read More <ChevronDown className="w-3.5 h-3.5" /></>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

const MessageItem = React.memo(({ msg, activePersona, markdownComponents }: { msg: ChatMessage, activePersona: any, markdownComponents: any }) => {
  return (
    <div
      className={`flex gap-4 w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} py-4`}
    >
      {msg.role !== 'user' && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border bg-zinc-900 outline outline-4 outline-[#09090b]/40 border-zinc-700 text-indigo-400 mt-2 shadow-sm relative z-10">
          {activePersona?.icon || <Bot className="w-4 h-4" />}
        </div>
      )}
      
      <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start w-full'}`}>
            {msg.role === 'user' && msg.images && msg.images.length > 0 && (
              <div className="flex flex-wrap justify-end gap-2 mb-2">
                {msg.images.map((img: string, idx: number) => (
                  <img key={idx} src={img} alt="Attachment" className="max-w-[280px] max-h-[280px] w-auto h-auto object-cover rounded-2xl border border-zinc-700/50 shadow-sm" />
                ))}
              </div>
            )}

          <div className={`text-[15px] leading-relaxed max-w-none shadow-sm ${
            msg.role === 'user' 
            ? (msg.content ? 'bg-zinc-800/80 text-zinc-100 rounded-3xl py-3 px-5 border border-zinc-700/50 shadow-md' : '')
            : 'bg-transparent text-zinc-300 w-full prose prose-invert prose-p:leading-loose prose-pre:bg-zinc-900 prose-pre:border prose-pre:border-zinc-800 pt-2'
          }`}>
            {msg.role !== 'user' && msg.images && msg.images.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {msg.images.map((img: string, idx: number) => (
                  <img key={idx} src={img} alt="Attachment" className="max-w-[200px] h-auto object-cover rounded-xl border border-zinc-700/50" />
                ))}
              </div>
            )}
            
            {msg.role === 'user' ? (
              <div className="whitespace-pre-wrap">{msg.content}</div>
            ) : (
              <ExpandableMarkdown 
                content={msg.content} 
                markdownComponents={markdownComponents} 
              />
            )}

            {msg.model && msg.role !== 'user' && (
              <div className="mt-4 pt-3 flex flex-col md:flex-row items-start md:items-center justify-between border-t border-zinc-800/50">
                 {msg.usage ? (
                   <div className="flex gap-3 text-[9px] font-mono text-zinc-500 uppercase tracking-widest mb-2 md:mb-0">
                      <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> P: {msg.usage.prompt}</span>
                      <span className="flex items-center gap-1"><Terminal className="w-3 h-3" /> C: {msg.usage.completion}</span>
                      <span className="text-zinc-400 font-bold ml-2">TOTAL: {msg.usage.total}</span>
                   </div>
                 ) : <div />}
                 <div className="flex gap-2">
                    <button 
                      onClick={() => navigator.clipboard.writeText(msg.content)}
                      className="text-zinc-500 hover:text-white flex items-center justify-center w-8 h-8 rounded-md hover:bg-zinc-800 transition-colors bg-zinc-900 border border-zinc-800"
                      title="Copy"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                 </div>
              </div>
            )}
          </div>
      </div>
    </div>
  );
});

interface GeminiChatProps {
  leftOpen?: boolean;
  setLeftOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  rightOpen?: boolean;
  setRightOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function GeminiChat({ leftOpen, setLeftOpen, rightOpen, setRightOpen }: GeminiChatProps) {
  const [query, setQuery] = useState(() => localStorage.getItem("current_query") || "");
  const [queryImages, setQueryImages] = useState<string[]>([]);
  const [model, setModel] = useState(() => MODELS[0].id);
  const [persona, setPersona] = useState(PERSONAS[0].id);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("gemini_key") || "");
  const [history, setHistory] = useState<ChatMessage[]>(() => {
    try { return JSON.parse(localStorage.getItem("chat_history") || "[]"); } 
    catch { return []; }
  });
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try { return JSON.parse(localStorage.getItem("chat_sessions") || "[]"); } 
    catch { return []; }
  });
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(() => localStorage.getItem("current_session_id") || null);
  const [showSessionsModal, setShowSessionsModal] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingSessionTitle, setEditingSessionTitle] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [usage, setUsage] = useState(() => Number(localStorage.getItem("token_usage") || 0));
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [tempApiKey, setTempApiKey] = useState(() => localStorage.getItem("gemini_key") || "");
  const [showKey, setShowKey] = useState(false);
  const [showPersonas, setShowPersonas] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAutoNotesMode, setIsAutoNotesMode] = useState(false);
  const [testResultMessage, setTestResultMessage] = useState("");
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [useCodeExecution, setUseCodeExecution] = useState(() => localStorage.getItem("use_code_execution") === "true");
  const [enhancePrompt, setEnhancePrompt] = useState(() => localStorage.getItem("enhance_prompt") === "true");
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const apiKeyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSettingsOpen) {
      setTempApiKey(apiKey);
    }
  }, [isSettingsOpen, apiKey]);

  useEffect(() => {
    const handleTriggerPrompt = (e: any) => {
      handleSubmit(e.detail);
    };
    window.addEventListener('trigger-prompt', handleTriggerPrompt);
    return () => window.removeEventListener('trigger-prompt', handleTriggerPrompt);
  }, [apiKey, isLoading, history, model, persona, useCodeExecution, enhancePrompt, queryImages]);

  useEffect(() => {
    safeSetItem("use_code_execution", useCodeExecution.toString());
  }, [useCodeExecution]);

  useEffect(() => {
    safeSetItem("enhance_prompt", enhancePrompt.toString());
  }, [enhancePrompt]);

  useEffect(() => {
    safeSetItem("chat_history", JSON.stringify(history));
    safeSetItem("token_usage", usage.toString());
    scrollToBottom();
    
    if (history.length > 0) {
      let idToUse = currentSessionId;
      if (!idToUse) {
        idToUse = Date.now().toString();
        setCurrentSessionId(idToUse);
        safeSetItem("current_session_id", idToUse);
      }

      setSessions(prevSessions => {
        let updatedSessions = [...prevSessions];
        
        let newTitle = "New Chat";
        const firstUserMsg = history.find(m => m.role === 'user');
        if (firstUserMsg) {
            newTitle = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? "..." : "");
        }

        const index = updatedSessions.findIndex(s => s.id === idToUse);
        if (index >= 0) {
          updatedSessions[index] = { ...updatedSessions[index], history, updatedAt: new Date().toISOString(), title: newTitle };
        } else {
          updatedSessions.unshift({
            id: idToUse as string,
            title: newTitle,
            history,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
        safeSetItem("chat_sessions", JSON.stringify(updatedSessions));
        return updatedSessions;
      });
    }
  }, [history, usage, currentSessionId]);

  const virtuosoRef = useRef<any>(null);

  const scrollToBottom = () => {
    if (virtuosoRef.current && history.length > 0) {
      virtuosoRef.current.scrollToIndex({ index: history.length - 1, align: "end", behavior: "smooth" });
    } else {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const autoNotesTranscriptRef = useRef("");

  useEffect(() => {
    safeSetItem("selected_model", model);
  }, [model]);

  useEffect(() => {
    safeSetItem("current_query", query);
    autoNotesTranscriptRef.current = query;
  }, [query]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      if (!recognitionRef.current) {
        recognitionRef.current = new SpeechRecognition();
      }
      
      if (isAutoNotesMode) {
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';
        
        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            setQuery(prev => prev + (prev ? " " : "") + finalTranscript);
          }
        };
      } else {
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';
        
        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setQuery(prev => prev + (prev ? " " : "") + transcript);
          setIsListening(false);
        };
      }

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => {
        setIsListening(false);
        // We will handle auto-notes submission in toggleAutoNotes when stopping
      };
    }
  }, [isAutoNotesMode]);

  const toggleListening = () => {
    if (isAutoNotesMode) {
      toggleAutoNotes();
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const toggleAutoNotes = () => {
    if (isAutoNotesMode && isListening) {
      recognitionRef.current?.stop();
      setIsAutoNotesMode(false);
      setIsListening(false);
      
      const textToSubmit = autoNotesTranscriptRef.current;
      if (textToSubmit.trim().length > 0) {
         setQuery("");
         autoNotesTranscriptRef.current = "";
         setTimeout(() => {
           // We trick handleSubmit to consume the transcribed text and attach the hidden prompt
           const formattedPrompt = `[AUTO-NOTES DICTATION] I have dictated these messy thoughts. Please format them into structured, bulleted study notes or daily tasks using your available tools. Give me a brief response of what you saved.\n\nDictation: ${textToSubmit}`;
           handleSubmit(formattedPrompt);
         }, 100);
      }
    } else {
      setIsAutoNotesMode(true);
      setQuery(""); // Clear current query to start fresh Dictation
      autoNotesTranscriptRef.current = "";
      setTimeout(() => {
        setIsListening(true);
        recognitionRef.current?.start();
      }, 50);
    }
  };

  const exportChat = () => {
    const content = history.map(m => {
      let msgContent = m.content;
      if (m.role === 'comparison' && m.responses) {
        msgContent = m.responses.map(r => `#### MODEL: ${r.model}\n${r.content}`).join('\n\n---\n\n');
      }
      return `### ${m.role.toUpperCase()} (${new Date(m.timestamp).toLocaleString()})\n${msgContent}\n\n---\n`;
    }).join('\n');
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sakib-ai-session-${new Date().getTime()}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const saveKey = (val: string) => {
    setApiKey(val);
    safeSetItem("gemini_key", val);
  };

  const handlePaste = async () => {
    try {
      // Intentional use of navigator.clipboard for cross-platform support
      const text = await navigator.clipboard.readText();
      if (text) {
        setTempApiKey(text);
        setTestStatus("idle");
      }
    } catch (err) {
      console.warn("Programmatic paste blocked by browser policy. Falling back to native focus.");
      // Focus the input so the user can just press Ctrl+V
      apiKeyInputRef.current?.focus();
      apiKeyInputRef.current?.select();
      
      // Notify the user in a less intrusive but helpful way
      setTestStatus("idle");
      alert("⚠️ Browser Restriction: \n\nDirect 'PASTE' via button is blocked in this environment. \n\nWE HAVE FOCUSED THE INPUT FOR YOU: \nJust press Ctrl+V (Windows/Linux) or Cmd+V (Mac) now!");
    }
  };

  const testConnection = async () => {
    setTestStatus("testing");
    setTestResultMessage("");
    try {
      if (!apiKey) {
        setTestStatus("error");
        setTestResultMessage("Please enter an API Key first.");
        return;
      }
      
      const config = apiKey ? { headers: { Authorization: `Bearer ${apiKey}` } } : {};
      await axios.post("/api/ai/gemini", {
        model: "gemini-3-flash-preview",
        messages: [{ role: "user", content: "hi" }]
      }, config);
      setTestStatus("success");
      setTestResultMessage("Native System Sync Active!");
    } catch (err: any) {
      setTestStatus("error");
      const data = err.response?.data;
      let errMsg = "Network error";
      if (data?.error) {
         if (typeof data.error === 'object') {
           const baseMsg = data.error.message || "";
           const raw = data.error.metadata?.raw ? ` | Upstream Error: ${JSON.stringify(data.error.metadata.raw)}` : "";
           errMsg = baseMsg + raw || JSON.stringify(data.error);
         } else {
           errMsg = data.error;
         }
      } else if (data?.message) {
        errMsg = data.message;
      }
      setTestResultMessage(errMsg);
    }
  };

  const clearHistory = () => {
    // Legacy mapping (just for New Chat now)
    setHistory([]);
    setCurrentSessionId(null);
    localStorage.removeItem("chat_history");
    localStorage.removeItem("current_session_id");
  };

  const loadSession = (id: string) => {
    const sessionToLoad = sessions.find(s => s.id === id);
    if (sessionToLoad) {
      setCurrentSessionId(id);
      setHistory(sessionToLoad.history);
      safeSetItem("current_session_id", id);
      safeSetItem("chat_history", JSON.stringify(sessionToLoad.history));
      setShowSessionsModal(false);
    }
  };

  const deleteSession = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    safeSetItem("chat_sessions", JSON.stringify(updated));
    if (currentSessionId === id) {
      clearHistory();
    }
  };

  const saveEditedSession = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!editingSessionTitle.trim()) {
      setEditingSessionId(null);
      return;
    }
    const updated = sessions.map(s => s.id === id ? { ...s, title: editingSessionTitle.trim() } : s);
    setSessions(updated);
    safeSetItem("chat_sessions", JSON.stringify(updated));
    setEditingSessionId(null);
  };

  const handleSubmit = async (overrideQuery?: string) => {
    const activeQuery = overrideQuery || query;
    if ((!activeQuery && queryImages.length === 0) || isLoading) return;

    const currentImages = [...queryImages];

    const parseError = (err: any) => {
      const data = err.response?.data;
      if (!data) return "Network error or terminal timeout. Check your connection.";
      if (data.error) {
        if (typeof data.error === 'object') {
           const baseMsg = data.error.message || "";
           // Extract raw provider error if available (vital for "Provider returned error")
           const raw = data.error.metadata?.raw ? ` | Upstream Error: ${JSON.stringify(data.error.metadata.raw)}` : "";
           return baseMsg + raw || JSON.stringify(data.error);
        }
        return data.error;
      }
      if (data.message) return data.message;
      return `Detailed Debug: ${JSON.stringify(data)}`;
    };
    
    const userMsg: ChatMessage = { 
      role: "user", 
      content: activeQuery,
      images: currentImages.length > 0 ? currentImages : undefined,
      timestamp: new Date().toISOString() 
    };
    
    const currentPersona = PERSONAS.find(p => p.id === persona);
    const systemMsg: ChatMessage = {
      role: "system",
      content: currentPersona?.prompt || "",
      timestamp: new Date().toISOString()
    };

    setHistory(prev => [...prev, userMsg]);
    if (!overrideQuery) {
      setQuery("");
      setQueryImages([]);
    }
    setIsLoading(true);

    const historyForContext = history.filter(m => m.role !== 'system').slice(-10).map(m => ({
      role: m.role === 'comparison' ? 'assistant' : m.role,
      content: m.role === 'comparison' ? (m.responses?.[0]?.content || "") : m.content,
      images: m.images
    }));

    const messages = [
      { role: "system", content: systemMsg.content },
      ...historyForContext,
      { role: userMsg.role, content: userMsg.content, images: userMsg.images }
    ];

    try {
      // Fallback order handled by the backend, but we pass the user's preference
      const targetModel = model;
      
      const endpoint = "/api/ai/gemini";
      const bodyConfig = { model: targetModel, messages, useCodeExecution, enhancePrompt };
      const config = apiKey ? { headers: { Authorization: `Bearer ${apiKey}` } } : {};

      const response = await axios.post(endpoint, bodyConfig, config);

      const responseData = response.data;
      const usageData = responseData.usage || {};
      let responseContent = responseData.choices[0]?.message?.content || "";
      
      if (responseData.functionCalls && responseData.functionCalls.length > 0) {
        responseData.functionCalls.forEach((call: any, idx: number) => {
          if (call.name === "addDailyTask" && call.args?.title) {
            let savedTasks = [];
            try { savedTasks = JSON.parse(localStorage.getItem('sakib_daily_tasks') || "[]"); } catch {}
            savedTasks.push({ id: Date.now().toString() + '-' + idx, title: call.args.title, done: false });
            safeSetItem('sakib_daily_tasks', JSON.stringify(savedTasks));
            window.dispatchEvent(new Event('sakib_tasks_updated'));
            responseContent += `\n\n*(Automatically added task: ${call.args.title})*`;
          } else if (call.name === "saveNote" && call.args?.content) {
            let savedNotes = localStorage.getItem('sakib_notes') || "";
            const newContent = `\n\n--- AUTO-NOTE (${new Date().toLocaleString()}) ---\n${call.args.content}`;
            savedNotes = savedNotes ? savedNotes + newContent : newContent.trim();
            safeSetItem('sakib_notes', savedNotes);
            window.dispatchEvent(new Event('sakib_notes_updated'));
            responseContent += `\n\n*(Automatically saved note!)*`;
          }
        });
        
        if (!responseContent.trim()) {
           responseContent = "I've handled that for you brother!";
        }
      }

      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: responseContent,
        model: responseData.model,
        timestamp: new Date().toISOString(),
        usage: {
          prompt: usageData.promptTokenCount || 0,
          completion: usageData.candidatesTokenCount || 0,
          total: usageData.totalTokenCount || usageData.total_tokens || 0
        }
      };

      setHistory(prev => [...prev, assistantMsg]);
      setUsage(prev => prev + (usageData.totalTokenCount || usageData.total_tokens || 0));
    } catch (err: any) {
      const errMsg: ChatMessage = {
        role: "assistant",
        content: `❌ Authentication/API Error: ${parseError(err)}`,
        timestamp: new Date().toISOString()
      };
      setHistory(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const activePersona = PERSONAS.find(p => p.id === persona);

  const markdownComponents = React.useMemo(() => ({
    code({node, inline, className, children, ...props}: any) {
      const match = /language-(\w+)/.exec(className || '');
      return !inline && match ? (
        <div className="rounded-2xl overflow-hidden my-6 border border-zinc-800/50 shadow-2xl">
          <div className="bg-zinc-900 px-5 py-3 flex justify-between items-center border-b border-zinc-800">
             <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                </div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em] font-black">{match[1]}</span>
             </div>
             <button 
              onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ''))}
              className="text-zinc-600 hover:text-brand flex items-center gap-1.5 transition-all text-[9px] font-black uppercase tracking-widest bg-zinc-950 px-3 py-1 rounded-lg border border-zinc-800"
             >
               <Copy className="w-3.5 h-3.5" />
               COPY
             </button>
          </div>
          <SyntaxHighlighter
            style={oneDark as any}
            language={match[1]}
            PreTag="div"
            customStyle={{ margin: 0, padding: '1.5rem', background: '#09090b', fontSize: '13px', lineHeight: '1.6' }}
            {...props}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      ) : (
        <code className="bg-brand/10 text-brand px-2 py-0.5 rounded-lg text-xs font-mono font-bold" {...props}>
          {children}
        </code>
      );
    },
    p({children}: any) {
      return <p className="mb-4 last:mb-0 leading-loose">{children}</p>;
    },
    table({children}: any) {
      return (
        <div className="overflow-x-auto my-6 border border-zinc-800/80 rounded-xl shadow-2xl bg-zinc-900/20">
          <table className="w-full text-sm text-left border-collapse m-0">{children}</table>
        </div>
      );
    },
    thead({children}: any) {
      return <thead className="text-[10px] uppercase font-mono tracking-widest bg-zinc-900 border-b border-zinc-800 text-zinc-400">{children}</thead>;
    },
    tbody({children}: any) {
      return <tbody className="divide-y divide-zinc-800/50">{children}</tbody>;
    },
    tr({children}: any) {
      return <tr className="hover:bg-zinc-800/20 transition-colors">{children}</tr>;
    },
    th({children}: any) {
      return <th className="px-6 py-4 font-black text-zinc-300 whitespace-nowrap">{children}</th>;
    },
    td({children}: any) {
      return <td className="px-6 py-4 bg-[#0a0a0c]/50 text-zinc-300 align-middle border-b border-zinc-800/30 font-medium">{children}</td>;
    },
    a({node, href, children, ...props}: any) {
      if (props.className?.includes('data-footnote-backref')) {
        return <a href={href} className="text-brand hover:text-brand-hover hover:underline font-mono px-1 ml-1" {...props}>{children}</a>;
      }
      return <a href={href} className="text-brand hover:underline font-medium" target={href?.startsWith('#') ? undefined : "_blank"} rel="noopener noreferrer" {...props}>{children}</a>;
    },
    sup({children}: any) {
       return <sup className="text-[10px] text-brand ml-0.5 font-bold">{children}</sup>;
    },
    section({node, children, ...props}: any) {
      if (props['data-footnotes']) {
        return (
          <section className="mt-8 pt-6 border-t border-zinc-800/50 text-xs text-zinc-400" {...props}>
             <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-600"></div>
                <h3 className="text-zinc-500 font-mono uppercase tracking-widest text-[10px] font-black m-0">Footnotes & Citations</h3>
             </div>
             {children}
          </section>
        );
      }
      return <section {...props}>{children}</section>;
    },
    h2({node, children, className, ...props}: any) {
      if (className === 'sr-only') {
         return <span className="hidden">{children}</span>; 
      }
      return <h2 className="text-lg font-bold mt-6 mb-4 text-zinc-100" {...props}>{children}</h2>;
    }
  }), []);

  return (
    <div className="flex flex-col h-full space-y-6 relative">
      {/* HUD Bar */}
      <div className="flex items-center justify-between pb-4 pt-4 px-4 md:px-8 border-b border-zinc-800/40 opacity-70 hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setShowPersonas(!showPersonas)}
                className="flex items-center gap-2 text-zinc-300 hover:text-white transition-all font-semibold text-lg"
              >
                {activePersona?.name}
                <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${showPersonas ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {showPersonas && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full mt-3 left-0 w-72 bg-zinc-900/95 backdrop-blur-xl rounded-2xl overflow-hidden p-2 z-50 border border-zinc-800 shadow-2xl glass-morphism"
                  >
                    <div className="px-3 pt-2 pb-3 mb-2 border-b border-zinc-800/50">
                      <p className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest">Select Agent</p>
                    </div>
                    {PERSONAS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => { setPersona(p.id); setShowPersonas(false); }}
                        className={`w-full p-3 flex items-center gap-4 text-left transition-all rounded-xl group ${
                          persona === p.id ? 'bg-indigo-500/10 text-indigo-100' : 'hover:bg-zinc-800/80 text-zinc-400'
                        }`}
                      >
                        <div className={`p-2 rounded-lg transition-colors ${persona === p.id ? 'bg-indigo-500/20 text-indigo-400' : 'bg-zinc-800 text-zinc-500 group-hover:text-zinc-300 group-hover:bg-zinc-700'}`}>
                          {p.icon}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold leading-none mb-1">{p.name}</p>
                          <p className="text-[11px] text-zinc-500 group-hover:text-zinc-400 transition-colors">Switch persona</p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
           <button 
             onClick={clearHistory}
             className="px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all rounded-lg border border-zinc-800 bg-zinc-900 group font-medium text-xs flex items-center gap-2 mr-2 shadow-sm"
           >
             <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
             New Chat
           </button>
           <button 
            onClick={exportChat}
            disabled={history.length === 0}
            className="p-2 text-zinc-500 hover:text-white transition-all rounded-lg hover:bg-zinc-800 disabled:opacity-30"
            title="Export Session"
          >
            <Download className="w-4 h-4" />
          </button>
           <button 
            onClick={() => setShowSessionsModal(true)}
            className="p-2 text-zinc-500 hover:text-white transition-all rounded-lg hover:bg-zinc-800 group"
            title="Chat History"
          >
            <History className="w-4 h-4 group-hover:rotate-[-45deg] transition-transform" />
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-zinc-500 hover:text-white transition-all rounded-lg hover:bg-zinc-800 group"
            title="Settings"
          >
            <Settings className="w-4 h-4 group-hover:rotate-45 transition-transform" />
          </button>
          
        </div>
      </div>

      {/* Model Selection Rail */}
      <div className="flex items-center justify-between border-b border-zinc-800/50 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar no-scrollbar flex-grow">
          <div className="flex items-center gap-2 whitespace-nowrap">
            {MODELS.map((m) => {
              const isSelected = model === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  className={`px-4 py-2 rounded-xl border text-[11px] font-medium transition-all flex items-center gap-2 ${
                    isSelected
                    ? 'bg-zinc-800 border-zinc-700 text-zinc-100 shadow-sm' 
                    : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                  }`}
                >
                  <span className="w-4 text-center">{m.icon}</span>
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex gap-2 pl-4 border-l border-zinc-800/50">
           <button
             onClick={() => setUseCodeExecution(!useCodeExecution)}
             className={`px-3 py-1.5 rounded-xl border text-[11px] font-medium transition-all flex items-center gap-2 ${
               useCodeExecution 
               ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-sm' 
               : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
             }`}
             title="Code Execution allows AI to write and test Python for perfect math/logic answers"
           >
             <Terminal className="w-3.5 h-3.5" />
             Code Execution
           </button>
           <button
             onClick={() => setEnhancePrompt(!enhancePrompt)}
             className={`px-3 py-1.5 rounded-xl border text-[11px] font-medium transition-all flex items-center gap-2 ${
               enhancePrompt 
               ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 shadow-sm' 
               : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
             }`}
             title="Enhance Prompt turns your input into a Master Prompt in the background for a superior answer"
           >
             <Sparkles className="w-3.5 h-3.5" />
             Enhance Prompt
           </button>
        </div>
      </div>

      {/* Chat Display */}
      {history.length === 0 ? (
        <div 
          ref={chatContainerRef}
          className="flex-grow overflow-y-auto pr-2 custom-scrollbar min-h-[450px] px-2 md:px-8 lg:px-24 pt-8"
        >
          <div className="h-full flex flex-col items-center justify-center pb-12">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col items-center"
            >
               <div className="relative mb-8">
                 <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full scale-150 animate-pulse" />
                 <div className="p-5 rounded-3xl border border-zinc-800/80 bg-zinc-900/80 backdrop-blur-sm relative shadow-2xl">
                   {activePersona?.icon || <Sparkles className="w-10 h-10 text-indigo-400" />}
                 </div>
               </div>
              <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100 mb-2">How can I help you today?</h2>
              <p className="text-sm text-zinc-500 mb-10 max-w-md text-center">Your personal study companion powered by intelligent agents.</p>
            </motion.div>

            {/* Quick Bubbles */}
            <div className="max-w-4xl w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 px-4">
              {activePersona?.bubbles?.map((bubble, i) => (
                <button
                  key={i}
                  onClick={() => handleSubmit(bubble)}
                  className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/60 hover:bg-zinc-800/80 hover:border-zinc-700 transition-all text-left flex flex-col gap-2 relative group shadow-sm backdrop-blur-sm"
                >
                  <p className="text-[13px] text-zinc-400 font-medium group-hover:text-zinc-200 leading-relaxed">{bubble}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <Virtuoso
          ref={virtuosoRef}
          data={history}
          className="flex-grow custom-scrollbar min-h-[450px] px-2 md:px-8 lg:px-24 pt-8"
          itemContent={(index, msg) => (
             <div className="max-w-4xl mx-auto w-full">
               <MessageItem key={index} msg={msg} activePersona={activePersona} markdownComponents={markdownComponents} />
             </div>
          )}
          components={{
             Footer: () => (
               <div className="pb-8 max-w-4xl mx-auto w-full">
                 {isLoading && (
                   <div className="flex gap-4 w-full justify-start mt-8">
                      <div className="p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0 border bg-zinc-900 border-zinc-800 text-zinc-400 mt-1">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="flex items-center p-2 text-zinc-400">
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                      </div>
                   </div>
                 )}
                 <div ref={chatEndRef} className="h-4" />
               </div>
             )
          }}
          atBottomStateChange={(atBottom) => {
             setShowScrollBottom(!atBottom);
          }}
          followOutput="smooth"
        />
      )}

      <AnimatePresence>
        {showScrollBottom && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 z-50"
          >
            <button
              onClick={scrollToBottom}
              className="px-4 py-2 bg-zinc-800 text-zinc-300 hover:text-white rounded-full shadow-lg border border-zinc-700/50 hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
            >
              <ArrowDown className="w-4 h-4" />
              <span>Scroll to Bottom</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sessions Modal */}
      <AnimatePresence>
        {showSessionsModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-[#09090b]/80 backdrop-blur-sm flex justify-center items-center p-4"
            onClick={() => setShowSessionsModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                <div className="flex items-center gap-2 text-zinc-100 font-semibold">
                  <History className="w-5 h-5 text-indigo-400" />
                  Chat History
                </div>
                <button onClick={() => setShowSessionsModal(false)} className="p-2 -mr-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-grow overflow-y-auto p-4 custom-scrollbar space-y-2">
                {sessions.length === 0 ? (
                   <p className="text-zinc-500 text-center py-10">No past conversations found.</p>
                ) : (
                  sessions.map((s) => (
                    <div 
                      key={s.id} 
                      onClick={() => loadSession(s.id)}
                      className={`group p-3 rounded-xl border transition-all cursor-pointer flex gap-3 items-center justify-between ${currentSessionId === s.id ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-100' : 'bg-zinc-950 border-zinc-800/50 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300'}`}
                    >
                      <div className="flex-grow min-w-0 flex items-center gap-3">
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${currentSessionId === s.id ? 'bg-indigo-500/20 text-indigo-400' : 'bg-zinc-900 text-zinc-500'}`}>
                           <History className="w-4 h-4" />
                         </div>
                         {editingSessionId === s.id ? (
                           <div className="flex-1 flex gap-2 w-full pr-2" onClick={e => e.stopPropagation()}>
                             <input 
                               autoFocus
                               value={editingSessionTitle}
                               onChange={(e) => setEditingSessionTitle(e.target.value)}
                               onKeyDown={(e) => e.key === 'Enter' && saveEditedSession(s.id, e as any)}
                               className="flex-1 min-w-0 bg-black border border-zinc-700 rounded px-2 py-1 text-sm text-zinc-200 focus:outline-none focus:border-brand"
                             />
                             <button onClick={(e) => saveEditedSession(s.id, e)} className="text-xs bg-zinc-100 text-black px-2 py-1 rounded font-medium shrink-0">Save</button>
                             <button onClick={(e) => { e.stopPropagation(); setEditingSessionId(null); }} className="text-xs text-zinc-500 hover:text-white px-2 py-1 shrink-0">Cancel</button>
                           </div>
                         ) : (
                           <div className="flex-1 min-w-0 overflow-hidden">
                             <p className="font-semibold text-sm truncate">{s.title || "New Chat"}</p>
                             <p className="text-xs text-zinc-500 mt-0.5">{new Date(s.updatedAt).toLocaleString()}</p>
                           </div>
                         )}
                      </div>
                      
                      {editingSessionId !== s.id && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingSessionId(s.id); setEditingSessionTitle(s.title); }}
                            className="p-1.5 text-zinc-500 hover:text-zinc-200 rounded hover:bg-zinc-700 transition-colors"
                            title="Rename"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-edit-2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                          </button>
                          <button 
                            onClick={(e) => deleteSession(s.id, e)}
                            className="p-1.5 text-zinc-500 hover:text-red-400 rounded hover:bg-red-400/10 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controller Block */}
      <div className="w-full relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="flex gap-3 bg-zinc-900 border border-zinc-800 rounded-3xl p-2 items-end shadow-sm">
          <div className="relative flex-grow flex items-end">
            <label className="cursor-pointer p-3 rounded-full transition-all flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 mb-0.5">
              <input 
                type="file" 
                accept="image/*" 
                multiple 
                className="hidden" 
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  files.forEach(file => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setQueryImages(prev => [...prev, reader.result as string]);
                    };
                    reader.readAsDataURL(file);
                  });
                  e.target.value = '';
                }} 
              />
              <ImageIcon className="w-5 h-5" />
            </label>
            <button 
              onClick={toggleListening}
              className={`p-3 rounded-full transition-all flex items-center justify-center mb-0.5 ${
                isListening && !isAutoNotesMode
                ? 'text-red-400 animate-pulse bg-red-400/10' 
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
              title="Voice Input"
            >
              {isListening && !isAutoNotesMode ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button 
              onClick={toggleAutoNotes}
              className={`p-3 rounded-full transition-all flex items-center justify-center mb-0.5 ${
                isAutoNotesMode 
                ? 'text-indigo-400 animate-pulse bg-indigo-400/10 border border-indigo-500/30' 
                : 'text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800'
              }`}
              title="Auto-Notes Dictation (Wispr Flow Alternative)"
            >
              <AudioLines className="w-5 h-5" />
            </button>
            <div className="flex-grow relative flex flex-col justify-end">
              {queryImages.length > 0 && (
                <div className="flex gap-2 overflow-x-auto z-10 w-full mb-2">
                  {queryImages.map((img, idx) => (
                    <div key={idx} className="relative group/img">
                      <img src={img} alt="Upload" className="w-16 h-16 object-cover rounded-xl border border-zinc-700" />
                      <button 
                        onClick={() => setQueryImages(prev => prev.filter((_, i) => i !== idx))}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover/img:opacity-100 transition-opacity shadow-lg"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder={`Message ${activePersona?.name}...`}
                className="w-full bg-transparent border-0 px-2 py-3 text-[15px] focus:outline-none focus:ring-0 resize-none font-sans text-zinc-100 placeholder:text-zinc-500 min-h-[48px] max-h-[200px]"
                rows={1}
                style={{ height: "auto" }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
                }}
              />
            </div>
            
            <div className="flex items-center gap-1 mb-1">
              <button 
                onClick={() => handleSubmit()}
                disabled={(!query && queryImages.length === 0) || isLoading}
                className="w-10 h-10 bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-600 rounded-full flex items-center justify-center transition-all group overflow-hidden"
              >
                <div className="relative">
                   <ArrowRight className={`w-4 h-4 transition-transform duration-300 ${isLoading ? 'translate-x-12' : 'group-hover:translate-x-0.5'}`} />
                   {isLoading && <Loader2 className="w-4 h-4 absolute inset-0 animate-spin" />}
                </div>
              </button>
            </div>
          </div>
        </div>
        
        <div className="flex justify-center mt-3">
          <span className="text-[11px] text-zinc-500">Sakib AI Hub can make mistakes. Consider verifying important information.</span>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ y: 40, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg glass-morphism p-12 rounded-[48px] border-zinc-900 shadow-[0_50px_100px_rgba(0,0,0,0.8)] relative overflow-hidden group"
            >
              {/* Decorative accent */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="absolute top-8 right-8">
                 <button 
                  onClick={() => setIsSettingsOpen(false)} 
                  className="p-2 rounded-lg text-zinc-400 hover:text-white transition-all hover:bg-zinc-800"
                 >
                    <X className="w-5 h-5" />
                 </button>
              </div>

              <div className="space-y-8">
                <div>
                   <div className="p-3 bg-zinc-900 w-fit rounded-lg border border-zinc-800 mb-6">
                     <Settings className="w-6 h-6 text-zinc-300" />
                   </div>
                   <h3 className="text-xl font-semibold text-white">System Configuration</h3>
                   <p className="text-sm text-zinc-500 mt-1">Manage API keys and local preferences</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                       <label className="text-sm font-medium text-zinc-300">Google Gemini Key</label>
                      <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1">
                        Get Key
                        <ChevronRight className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="relative group/input">
                      <input 
                        ref={apiKeyInputRef}
                        type={showKey ? "text" : "password"}
                        value={tempApiKey}
                        onChange={(e) => setTempApiKey(e.target.value)}
                        onPaste={(e) => {
                          const pasted = e.clipboardData.getData('text');
                          if (pasted) setTempApiKey(pasted);
                        }}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck="false"
                        placeholder="AIzaSy..."
                        className="w-full bg-[#0A0A0A] border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all text-zinc-200 placeholder:text-zinc-600 pr-12 font-mono shadow-inner"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                        <button 
                          onClick={() => setShowKey(!showKey)}
                          className="p-1.5 text-zinc-500 hover:text-zinc-300 transition-colors rounded-md hover:bg-zinc-800"
                          title={showKey ? "Hide Key" : "Show Key"}
                        >
                          {showKey ? <X className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={handlePaste}
                          className="bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 px-3 py-1.5 rounded-md transition-all active:scale-95"
                        >
                          Paste
                        </button>
                        <button 
                          onClick={() => saveKey(tempApiKey)}
                          className="bg-white text-black hover:bg-zinc-200 text-xs font-medium px-3 py-1.5 rounded-md transition-all active:scale-95"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     <button 
                      onClick={testConnection}
                      disabled={testStatus === 'testing'}
                      className={`py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 border shadow-sm ${
                        testStatus === 'success' 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' 
                        : testStatus === 'error'
                        ? 'bg-red-500/10 border-red-500/20 text-red-500'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {testStatus === 'testing' ? <Loader2 className="w-4 h-4 animate-spin text-zinc-400" /> : <Zap className="w-4 h-4" />}
                      {testStatus === 'success' ? 'Verification OK' : testStatus === 'error' ? 'Verification Failed' : 'Test Connection'}
                    </button>

                    <button 
                      onClick={() => setIsSettingsOpen(false)}
                      className="py-3 rounded-lg text-sm font-medium bg-white text-black hover:bg-zinc-200 active:scale-[0.98] transition-all shadow-sm"
                    >
                      Done
                    </button>
                  </div>
                  
                  {testResultMessage && (
                    <div className={`text-xs font-medium p-3 rounded-lg border ${testStatus === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'} break-all`}>
                      {testResultMessage}
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-zinc-800/50 flex flex-col items-center gap-3">
                   <div className="flex gap-2">
                      {[1,2,3,4,5].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-zinc-900" />)}
                   </div>
                   <p className="text-[10px] text-zinc-800 font-mono italic uppercase tracking-tighter">
                     All local data caches are purged upon terminal exit.
                   </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
