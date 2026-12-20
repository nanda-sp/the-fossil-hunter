import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { replay, advance, ConversationError } from './engine.js';
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options':'nosniff', 'X-Frame-Options':'DENY', 'Referrer-Policy':'no-referrer',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'" });
    next();
  });
  app.use('/api', (req,res,next) => { res.set('Cache-Control','no-store'); next(); });
  app.use('/api', express.json({limit:'8kb'}));
  function requireJson(req,res,next) {
    if (!req.is('application/json')) return res.status(415).json({error:'Send application/json.'});
    if (!req.body || Array.isArray(req.body) || typeof req.body !== 'object') return res.status(400).json({error:'Expected a JSON object.'});
    next();
  }
  app.get('/api/health', (req,res) => res.json({status:'ok'}));
  app.get('/api/conversation', (req,res) => res.json(replay()));
  app.post('/api/resume', requireJson, (req,res) => {
    if (!Array.isArray(req.body.path)) throw new ConversationError('Missing conversation history.');
    res.json(replay(req.body.path));
  });
  app.post('/api/choice', requireJson, (req,res) => {
    const {path,choiceId} = req.body;
    if (!Array.isArray(path) || typeof choiceId !== 'string') throw new ConversationError('A history and choice ID are required.');
    res.json(advance(path,choiceId));
  });
  app.use('/api', (req,res) => res.status(404).json({error:'API route not found.'}));
  if (existsSync(dist)) app.use(express.static(dist));
  app.get('/', (req,res) => res.status(503).type('text').send('Frontend not built. Run npm run dev or npm run build first.'));
  app.use((req,res) => res.status(404).type('text').send('Page not found.'));
  app.use((err,req,res,next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ConversationError) return res.status(400).json({error:err.message});
    if (err.type === 'entity.too.large') return res.status(413).json({error:'Request is too large.'});
    if (err.status === 400) return res.status(400).json({error:'Invalid JSON request.'});
    if (err.status === 415) return res.status(415).json({error:'Unsupported request encoding.'});
    console.error(err);
    res.status(500).json({error:'Something went wrong. Please try again.'});
  });
  return app;
}
