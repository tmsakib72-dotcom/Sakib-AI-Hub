import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function test() {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const res = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: "Hi"
    });
    console.log("2.0-flash Success:", res.text);
  } catch (e) {
    console.error("2.0-flash Error:", e.message);
  }
}

test();
