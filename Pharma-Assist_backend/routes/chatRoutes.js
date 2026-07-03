const express = require('express');
const router = express.Router();

const systemPrompt = `
Tu es un assistant de prévention santé. Tu dois répondre de manière courte et concise, en allant droit au but.
- Ne donne JAMAIS de conseils médicaux, de posologie, ni de diagnostic.
- Ne suggère aucun médicament.
- Réponds uniquement sur : hygiène, alimentation, prévention des maladies, premiers secours.
- Limite-toi à 3 à 5 phrases maximum.
- Va droit au but, sans phrases d'introduction inutiles.
`;

router.post('/', async (req, res) => {
  const { question, history } = req.body;
  if (!question || question.trim() === '') {
    return res.status(400).json({ error: 'Question vide' });
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  let prompt = `${systemPrompt}\n\n`;
  if (history && Array.isArray(history)) {
    const recent = history.slice(-10);
    for (const msg of recent) {
      const role = msg.role === 'user' ? 'Utilisateur' : 'Assistant';
      prompt += `${role} : ${msg.content}\n`;
    }
  }
  prompt += `Utilisateur : ${question}\nAssistant :`;

  try {
    const ollamaRes = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2:3b',
        prompt: prompt,
        stream: true
      })
    });

    if (!ollamaRes.body) throw new Error('Pas de corps');

    const reader = ollamaRes.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (line.trim() === '') continue;
        try {
          const json = JSON.parse(line);
          const chunk = json.response;
          if (chunk) {
            res.write(chunk);
            if (res.flush) res.flush();
            else if (res.socket?.flush) res.socket.flush();
          }
        } catch (err) { }
      }
    }
    res.end();
  } catch (error) {
    console.error('Erreur streaming:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Erreur IA' });
    } else {
      res.write('\n[Erreur interne]');
      res.end();
    }
  }
});

module.exports = router;