import axios from 'axios';

async function test() {
  try {
     const req = {
       model: 'gemini-3-flash-preview',
       messages: [
         { role: 'user', content: 'write a story about a frog.' }
       ],
       enhancePrompt: true
     };
     const res = await axios.post('http://localhost:3000/api/ai/gemini', req);
     console.log("Success with enhancePrompt:", res.data.choices[0].message.content.substring(0, 100));
  } catch (e) {
     console.log("Failed:", e.response ? e.response.data : e.message);
  }
}
test();
