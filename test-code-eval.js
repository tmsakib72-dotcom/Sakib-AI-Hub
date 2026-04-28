import axios from 'axios';
async function test() {
  try {
    const res = await axios.post('http://localhost:3000/api/ai/gemini', {
      model: 'gemini-3-flash-preview',
      messages: [{role: 'user', content: 'What is 12345 * 54321?'}]
    });
    console.log(res.data.choices[0].message.content);
  } catch (e) {
    console.log(e.response ? e.response.data : e.message);
  }
}
test();
