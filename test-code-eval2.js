import { GoogleGenAI } from "@google/genai";

async function test() {
  const ai = new GoogleGenAI({ apiKey: "empty" });
  try {
     const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'What is 12345 * 54321?',
      config: {
        tools: [
          { codeExecution: {} },
          { functionDeclarations: [{ name: "testFn", description: "test" }] }
        ]
      }
    });
  } catch (e) {
     console.log(e.message);
  }
}
test();
