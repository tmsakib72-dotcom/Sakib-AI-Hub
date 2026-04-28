import * as fs from 'fs';
let code = fs.readFileSync('src/components/GeminiChat.tsx', 'utf8');
code = code.replace(/localStorage\.setItem/g, 'safeSetItem');
code = code.replace(/safeSetItem\(key, value\);/, 'localStorage.setItem(key, value);');
fs.writeFileSync('src/components/GeminiChat.tsx', code);
console.log('done');
