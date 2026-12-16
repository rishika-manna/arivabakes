import express, { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { formatInstagramDmBrief, validateEnquiry, EnquiryInput } from './src/utils/enquiry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const requestLog = new Map<string, number[]>();

function rateLimitEnquiry(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);

  if (timestamps.length >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many enquiry preparation requests. Please wait a moment or message @arivabakes directly on Instagram.',
    });
    return;
  }

  timestamps.push(now);
  requestLog.set(ip, timestamps);
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob:",
        "connect-src 'self' https: ws: wss:",
      ].join('; ')
    );
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/enquiry/prepare', rateLimitEnquiry, (req, res) => {
    try {
      const body = (req.body || {}) as Partial<EnquiryInput> & { requireBulkFields?: boolean };
      const requireBulkFields = Boolean(body.requireBulkFields);

      const candidate: EnquiryInput = {
        name: typeof body.name === 'string' ? body.name : '',
        email: typeof body.email === 'string' ? body.email : '',
        phone: typeof body.phone === 'string' ? body.phone : '',
        occasion:
          typeof body.occasion === 'string'
            ? (body.occasion as EnquiryInput['occasion'])
            : 'regular-order',
        quantity: typeof body.quantity === 'string' ? body.quantity : '',
        preferredDate: typeof body.preferredDate === 'string' ? body.preferredDate : '',
        cityOrLocation: typeof body.cityOrLocation === 'string' ? body.cityOrLocation : '',
        message: typeof body.message === 'string' ? body.message : '',
        selectedProduct: typeof body.selectedProduct === 'string' ? body.selectedProduct : undefined,
      };

      const validation = validateEnquiry(candidate, { requireBulkFields });
      if (!validation.valid) {
        res.status(400).json({
          valid: false,
          errors: validation.errors,
        });
        return;
      }

      const dmBrief = formatInstagramDmBrief(validation.sanitized);

      res.status(200).json({
        valid: true,
        orderConfirmed: false,
        deliveryChannel: 'instagram-dm',
        instagramUrl: 'https://www.instagram.com/arivabakes/',
        dmBrief,
        notice:
          'This prepares your enquiry brief for Instagram DM. Submitting here does not confirm an order until Ariva Bakes replies on Instagram.',
      });
    } catch {
      res.status(400).json({
        error: 'Unable to process enquiry request. Please check your details and try again.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { maxAge: '1h', index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ariva Bakes server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
