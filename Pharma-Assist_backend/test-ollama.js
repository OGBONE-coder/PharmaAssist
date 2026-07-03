const start = Date.now();
let firstChunkTime = null;

fetch('http://localhost:11434/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'llama3.2:3b',
    prompt: "Que faire en cas de morsure de serpent ?",
    stream: true
  })
}).then(res => {
  if (!res.body) throw new Error('Pas de body');
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  function read() {
    reader.read().then(({ done, value }) => {
      if (done) return;
      const chunk = decoder.decode(value);
      if (firstChunkTime === null) {
        firstChunkTime = Date.now() - start;
        console.log(`✅ Premier chunk après ${firstChunkTime} ms`);
      }
      process.stdout.write(chunk);
      read();
    });
  }
  read();
}).catch(err => console.error(err));
