const https = require('https');

https.get('https://openrouter.ai/api/v1/models', (resp) => {
  let data = '';
  resp.on('data', (chunk) => { data += chunk; });
  resp.on('end', () => {
    const models = JSON.parse(data).data;
    const freeModels = models.filter(m => m.id.toLowerCase().includes('free'));
    console.log(JSON.stringify(freeModels.map(m => m.id), null, 2));
  });
}).on("error", (err) => {
  console.log("Error: " + err.message);
});
