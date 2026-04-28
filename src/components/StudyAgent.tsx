import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GraduationCap, Send, BookOpen, ListChecks, HelpCircle, FileText, FastForward, Loader2, Layers, Copy, Download, Check } from "lucide-react";

export default function StudyAgent() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [tokenUsage, setTokenUsage] = useState<{promptTokenCount: number, candidatesTokenCount: number, totalTokenCount: number} | null>(null);
  const [result, setResult] = useState<{
    summary: string;
    notes: string;
    questions: string;
    quiz: { q: string, a: string }[];
    revision: string;
  } | null>(null);

  const generateMarkdown = (data: typeof result) => {
    if (!data) return "";
    return `# Study Summary\n\n${data.summary}\n\n` +
           `## Notes\n\n${data.notes}\n\n` +
           `## Important Questions\n\n${data.questions}\n\n` +
           `## Quiz\n\n${data.quiz.map((q, i) => `${i + 1}. ${q.q}\n   A: ${q.a}`).join('\n')}\n\n` +
           `## Next Step\n\n${data.revision}\n`;
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(generateMarkdown(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([generateMarkdown(result)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "study-notes.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  const processStudy = async () => {
    if (!input) return;
    setLoading(true);
    setErrorMsg("");
    setTokenUsage(null);
    try {
      const prompt = `You are a professional Class 8 Study Agent. 
      Analyze the following chapter content or topic description:
      "${input}"
      
      Generate a structured response in valid JSON format with these exact keys:
      - "summary": A clear 3-4 sentence summary in English.
      - "notes": Simple notes in a balanced mix of English and Bangla (5-7 points).
      - "questions": 10 important questions with short answers (English).
      - "quiz": An array of 5 objects, each with "q" (question) and "a" (answer) for a small quiz.
      - "revision": A 1-sentence tip on what to revise next to master this topic.
      
      Output ONLY the JSON.`;

      let response;
      try {
        const res = await fetch("/api/ai/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [{ role: "user", content: prompt }]
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `HTTP error ${res.status}`);
        }

        const data = await res.json();
        response = { 
          text: data.choices[0].message.content,
          usage: data.usage
        };
      } catch (e: any) {
        throw e;
      }

      if (response && response.text) {
        let text = response.text;
        if (response.usage) {
          setTokenUsage({
            promptTokenCount: response.usage.promptTokenCount || 0,
            candidatesTokenCount: response.usage.candidatesTokenCount || 0,
            totalTokenCount: response.usage.totalTokenCount || 0
          });
        }
        if (text.startsWith("```")) {
          text = text.replace(/^```(json)?\n/, "").replace(/\n```$/, "");
        }
        try {
          setResult(JSON.parse(text));
        } catch (parseErr) {
          console.error("JSON Parse Error:", parseErr, text);
          setErrorMsg("Failed to parse AI response. Please try again.");
          return;
        }
      } else {
        setErrorMsg("Empty response from AI.");
        return;
      }
    } catch (error: any) {
      console.error("Study Agent Error:", error);
      if (error?.status === 503 || error?.message?.includes("high demand")) {
        setErrorMsg("The AI model is experiencing high demand. Please try again in a moment.");
      } else {
        setErrorMsg(error?.message || "Failed to process study material. Check console or try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-morphism p-4 rounded-xl border-zinc-800">
      <div className="flex items-center gap-2 mb-4">
        <GraduationCap className="w-4 h-4 text-brand" />
        <h2 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none">Academic Module</h2>
      </div>

      <div className="space-y-4">
        <div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste source content here..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-[11px] focus:outline-none focus:border-brand transition-all min-h-[100px] resize-none mb-3 text-zinc-400 font-mono"
          />
          <button
            onClick={processStudy}
            disabled={loading || !input}
            className="w-full py-2 bg-brand/10 text-brand border border-brand/20 font-bold rounded-lg text-[10px] hover:bg-brand/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 uppercase tracking-widest"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Layers className="w-3 h-3" />}
            Extract Intelligence
          </button>
        </div>

        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-[11px] font-mono leading-relaxed"
            >
              ⚠️ {errorMsg}
            </motion.div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 pt-4 border-t border-zinc-900"
            >
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-brand uppercase tracking-widest flex items-center gap-1.5"><BookOpen className="w-3 h-3"/> Summary</h3>
                <div className="p-3 bg-zinc-900/50 rounded-lg">
                  <p className="text-[11px] text-zinc-300 leading-relaxed font-medium">{result.summary}</p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5"><FileText className="w-3 h-3"/> Notes</h3>
                <div className="p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10">
                  <p className="text-[11px] text-zinc-300 leading-relaxed whitespace-pre-wrap">{result.notes}</p>
                </div>
              </div>

              <div className="flex gap-2 w-full mt-2">
                <button 
                  onClick={handleCopy}
                  className="flex-1 py-1.5 px-3 bg-zinc-900 text-[9px] flex items-center justify-center gap-1.5 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800 border border-zinc-800 rounded-lg uppercase tracking-widest font-mono transition-colors"
                >
                  {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied" : "Copy MD"}
                </button>
                <button 
                  onClick={handleDownload}
                  className="flex-1 py-1.5 px-3 bg-zinc-900 text-[9px] flex items-center justify-center gap-1.5 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800 border border-zinc-800 rounded-lg uppercase tracking-widest font-mono transition-colors"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
                <button 
                  onClick={() => window.alert('Output available in expansion view (prototype limitation)')}
                  className="flex-1 py-1.5 px-3 bg-zinc-900 text-[9px] flex items-center justify-center gap-1.5 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800 border border-zinc-800 rounded-lg uppercase tracking-widest font-mono transition-colors"
                >
                  Expand QA & Quiz
                </button>
              </div>
              {tokenUsage && (
                <div className="flex justify-between items-center px-2 pt-2 border-t border-zinc-900 mt-4 text-[9px] font-mono text-zinc-500">
                  <div className="flex gap-4">
                    <span>Prompt: {tokenUsage.promptTokenCount.toLocaleString()}</span>
                    <span>Completion: {tokenUsage.candidatesTokenCount.toLocaleString()}</span>
                  </div>
                  <span>Total: {tokenUsage.totalTokenCount.toLocaleString()}</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
