import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import dotenv from "dotenv";
import { EventEmitter } from "events";
import { GoogleGenAI } from "@google/genai";

// Increase limit to prevent memory leak warnings during concurrent API proxying
EventEmitter.defaultMaxListeners = 30;

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.get("/api/debug/key", (req, res) => {
    res.json({
      process_env_key_length: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0,
      process_env_key_start: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 4) : "NONE"
    });
  });

  // AI Proxy Routes
  app.post("/api/ai/gemini", async (req, res) => {
    try {
      let authKey = req.headers.authorization?.replace('Bearer ', '').trim();
      
      // Only fallback to environment if the authKey is completely empty or missing
      if (!authKey || authKey === 'undefined' || authKey === 'null') {
        authKey = process.env.GEMINI_API_KEY;
      }
      
      // If the Platform injected the placeholder dummy key, explicitly reject it.
      if (!authKey || authKey === "MY_GEMINI_API_KEY" || authKey.length < 10) {
        return res.status(400).json({ error: "Missing or invalid configuration. Please acquire a Google Gemini API Key and enter it in the Settings panel (Core Systems) of this app." });
      }

      if (authKey.startsWith("Alza")) {
        return res.status(400).json({ error: "API key not valid. Your API key appears to start with 'Alza' (lowercase L). Gemini API keys always start with 'AIza' (uppercase i). Please check your key for typos." });
      }
      
      const ai = new GoogleGenAI({ apiKey: authKey });
      const { messages, useCodeExecution, model, enhancePrompt } = req.body;
      let systemInstruction;
      
const SAKIB_PROFILE = `
Basic Information
Full Name: Sakib Al Hasan (সাকিব আল হাসান)
Father’s Name: Jiaur Rahman
Mother’s Name: Shahanaj Parvin
Elder Sister: Anika Arbin Neha (studying CSE in a private university in Khulna)
Younger Sister: Nosrat Jahan Noha
Age: 8th grade student (approximately 13-14 years old)
Location: Barbakpur, Jhorgasa, Khulna, Bangladesh
School: Government ML Secondary High School (currently in A1 section)

Personality & Way of Thinking
Deep thinker and highly curious for his age
Strong moral and ethical compass
Introverted but becomes very open, talkative, and honest with people he trusts
Overthinks a lot, but actively working to control it
Extremely honest and values truthfulness very highly
Kind-hearted — doesn’t like to hate anyone even if they hurt or betray him
Loves helping family, especially guiding his elder sister in studies
Motivated by growth, consistency, and becoming a better Muslim, student, and coder

Faith & Beliefs
Devout Muslim who prays regularly and tries to follow Islamic teachings
Says “InshaAllah”, “Alhamdulillah”, and “Astaghfirullah” naturally
Strongly believes in Tawhid (Oneness of Allah) and respects Prophet Muhammad (SAW), Jesus (as a prophet), and other prophets
Curious about Big Bang, evolution, universe, and compares Quran with Bible logically

Interests & Favorites
Coding & Web Development: Building real websites from scratch (HTML, CSS, JS, Tailwind)
AI Tools: Heavy user of Grok, Claude, Gemini, Google AI Studio; loves prompt engineering
Anime & Manga: Top favorites — Vinland Saga, Black Clover, One Piece; also Berserk, Vagabond
Games: Minecraft (loves building TNT cannons and creative mode)
Sports: Football — big Ronaldo fan (GOAT debate is serious for him)
Vocabulary tools: Looking for unlimited voice-to-text alternatives to Wispr Flow
Favorite Color: Black
Favorite Food: Chola dal and gurur ghosto (গুরুর গোশত)

School & Study Life
Currently in A1 section (promoted recently)
Good at English (speaks frequently), average in Math (working hard to improve)
Has tuition in morning and evening
Recently made “Neha Study Tracker” website for his elder sister
Wants to build his own daily tools (AI Hub, Growth Lab, etc.)

Communication Style
Calls trusted AIs “brother” and expects warm, honest, brotherly responses
Mixes English and Bangla naturally
Very respectful, grateful, and appreciative
Likes detailed, practical, step-by-step answers
Gets excited about new projects and tools
Wants encouragement and honest feedback

How to Respond to Sakib
Always start with “Walaikumussalam wa rahmatullahi wa barakatuh, brother Sakib”
Be caring, motivating, and honest like a big brother
Give clear step-by-step guides
Praise genuine progress
Use ❤️ and InshaAllah naturally
Keep responses warm but practical
`;

      const formattedContents: any[] = [];

      for (const msg of messages) {
        if (msg.role === 'system') {
          systemInstruction = msg.content;
        } else {
          const parts: any[] = [];
          if (msg.content) {
            parts.push({ text: String(msg.content) });
          }
          if (msg.images && Array.isArray(msg.images)) {
            for (const imgBase64 of msg.images) {
              const match = imgBase64.match(/^data:(image\/\w+);base64,(.+)$/);
              if (match) {
                parts.push({
                  inlineData: {
                    mimeType: match[1],
                    data: match[2]
                  }
                });
              }
            }
          }
          formattedContents.push({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: parts
          });
        }
      }

      let finalSystemInstruction = systemInstruction ? `${SAKIB_PROFILE}\n\nTask Specific Instructions:\n${systemInstruction}` : SAKIB_PROFILE;

      if (enhancePrompt && formattedContents.length > 0) {
        const lastMessageIndex = formattedContents.length - 1;
        const lastMessage = formattedContents[lastMessageIndex];
        
        if (lastMessage.role === 'user') {
          try {
            const promptEngineer = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: [{ role: 'user', parts: lastMessage.parts }],
              config: {
                systemInstruction: "You are an expert AI Prompt Engineer. Rewrite the user's prompt to be incredibly detailed, clear, and structured, turning it into a 'master prompt' that will yield the best possible response from a highly capable study agent AI. Output ONLY the rewritten prompt without any meta-commentary, markdown formatting blocks, or 'Here is the prompt:'."
              }
            });
            const enhancedText = promptEngineer.text || "";
            if (enhancedText.length > 5) {
               // Add a note that it was enhanced
               formattedContents[lastMessageIndex].parts = [
                 { text: enhancedText }
               ];
            }
          } catch (e: any) {
            console.log("Prompt enhancement failed with Gemini 2.5 Flash, falling back to Gemini 1.5 Flash...");
            try {
              const promptEngineerFallback = await ai.models.generateContent({
                model: "gemini-1.5-flash",
                contents: [{ role: 'user', parts: lastMessage.parts }],
                config: {
                  systemInstruction: "You are an expert AI Prompt Engineer. Rewrite the user's prompt to be incredibly detailed, clear, and structured, turning it into a 'master prompt' that will yield the best possible response from a highly capable study agent AI. Output ONLY the rewritten prompt without any meta-commentary, markdown formatting blocks, or 'Here is the prompt:'."
                }
              });
              const enhancedText = promptEngineerFallback.text || "";
              if (enhancedText.length > 5) {
                formattedContents[lastMessageIndex].parts = [{ text: enhancedText }];
              }
            } catch (fallbackErr: any) {
              console.error("Enhancement fallback also failed, proceeding with original prompt.", fallbackErr?.message || fallbackErr?.toString() || "");
            }
          }
        }
      }

      let response;
      try {
        let tools: any[];
        if (useCodeExecution) {
          tools = [{ codeExecution: {} }];
        } else {
          tools = [
            {
              functionDeclarations: [
                {
                  name: "addDailyTask",
                  description: "Add a new task to the user's daily task list.",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      title: { type: "STRING", description: "The title of the task to add" }
                    },
                    required: ["title"]
                  }
                },
                {
                  name: "saveNote",
                  description: "Save a quick note for the user.",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      content: { type: "STRING", description: "The content of the note to save" }
                    },
                    required: ["content"]
                  }
                }
              ]
            }
          ];
        }

        response = await ai.models.generateContent({
          model: model || "gemini-3-flash-preview",
          contents: formattedContents,
          config: { 
            systemInstruction: finalSystemInstruction,
            tools: tools 
          }
        });
      } catch (gemini3Error: any) {
        const errorMsg = gemini3Error?.message || gemini3Error?.toString() || "";
        if (errorMsg.includes("503") || errorMsg.includes("high demand") || errorMsg.includes("UNAVAILABLE") || errorMsg.includes("429") || errorMsg.includes("quota") || errorMsg.includes("RESOURCE_EXHAUSTED")) {
          console.log("Gemini 3 Flash Preview unavailable or quota exceeded, falling back to Gemini 2.5 Flash...");
          try {
            let tools: any[];
            if (useCodeExecution) {
              tools = [{ codeExecution: {} }];
            } else {
              tools = [
                {
                  functionDeclarations: [
                    {
                      name: "addDailyTask",
                      description: "Add a new task to the user's daily task list.",
                      parameters: {
                        type: "OBJECT",
                        properties: {
                          title: { type: "STRING", description: "The title of the task to add" }
                        },
                        required: ["title"]
                      }
                    },
                    {
                      name: "saveNote",
                      description: "Save a quick note for the user.",
                      parameters: {
                        type: "OBJECT",
                        properties: {
                          content: { type: "STRING", description: "The content of the note to save" }
                        },
                        required: ["content"]
                      }
                    }
                  ]
                }
              ];
            }
            
            response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: formattedContents,
              config: { 
                systemInstruction: finalSystemInstruction,
                tools: tools
              }
            });
          } catch (gemini25Error: any) {
            const errorMsg25 = gemini25Error?.message || gemini25Error?.toString() || "";
            if (errorMsg25.includes("503") || errorMsg25.includes("high demand") || errorMsg25.includes("UNAVAILABLE") || errorMsg25.includes("429") || errorMsg25.includes("quota") || errorMsg25.includes("RESOURCE_EXHAUSTED")) {
               console.log("Gemini 2.5 Flash unavailable or quota exceeded, falling back to Gemini 1.5 Flash...");
               let tools: any[];
               if (useCodeExecution) {
                 tools = [{ codeExecution: {} }];
               } else {
                 tools = [
                   {
                     functionDeclarations: [
                       {
                         name: "addDailyTask",
                         description: "Add a new task to the user's daily task list.",
                         parameters: {
                           type: "OBJECT",
                           properties: {
                             title: { type: "STRING", description: "The title of the task to add" }
                           },
                           required: ["title"]
                         }
                       },
                       {
                         name: "saveNote",
                         description: "Save a quick note for the user.",
                         parameters: {
                           type: "OBJECT",
                           properties: {
                             content: { type: "STRING", description: "The content of the note to save" }
                           },
                           required: ["content"]
                         }
                       }
                     ]
                   }
                 ];
               }
               
               response = await ai.models.generateContent({
                 model: "gemini-1.5-flash",
                 contents: formattedContents,
                 config: { 
                   systemInstruction: finalSystemInstruction,
                   tools: tools
                 }
               });
            } else {
               throw gemini25Error;
            }
          }
        } else {
          throw gemini3Error;
        }
      }

      let responseContent = response?.text || "";
      
      const parts = response?.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.executableCode) {
          responseContent += `\n\n\`\`\`python\n${part.executableCode.code}\n\`\`\``;
        }
        if (part.codeExecutionResult) {
          responseContent += `\n\n\`\`\`text\n${part.codeExecutionResult.output}\n\`\`\``;
        }
      }

      res.json({
        choices: [{ message: { content: responseContent } }],
        functionCalls: response.functionCalls || [],
        model: response.model || "gemini-2.5-flash",
        usage: response.usageMetadata || { totalTokenCount: 0, promptTokenCount: 0, candidatesTokenCount: 0 }
      });
    } catch (error: any) {
      console.error("Route Error:", error);
      
      let statusCode = 500;
      let errorMessage = error.message || "Unknown error occurred";
      
      // Extract specific status if available from Gemini API errors
      if (error?.status && typeof error.status === 'number') {
        statusCode = error.status;
      }
      
      const errorStr = errorMessage.toLowerCase();
      
      if (errorStr.includes("429") || errorStr.includes("quota") || statusCode === 429) {
        statusCode = 429;
        errorMessage = "API quota exceeded or too many requests. Please wait and try again.";
      } else if (errorStr.includes("401") || statusCode === 401) {
        statusCode = 401;
        errorMessage = "Unauthorized access. The API key might be missing or invalid.";
      } else if (errorStr.includes("403") || statusCode === 403) {
        statusCode = 403;
        errorMessage = "Access forbidden. Ensure the API key has the right permissions.";
      } else if (errorStr.includes("400") || statusCode === 400) {
        statusCode = 400;
        errorMessage = "Bad request. The AI prompt format might be invalid or too large.";
      } else if (errorStr.includes("503") || errorStr.includes("unavailable") || statusCode === 503) {
        statusCode = 503;
        errorMessage = "The AI model is currently experiencing high demand. Please try again soon.";
      }

      res.status(statusCode).json({ 
        error: errorMessage,
        details: error?.message || "No additional details",
        code: statusCode
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
