import 'dotenv/config';
import { createHash } from 'crypto';
import Anthropic from '@anthropic-ai/sdk';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

const app = express();
const PORT = process.env.PORT || 3001;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// ─── Security Middleware ────────────────────────────────

// HTTP security headers
app.use(helmet());

// HTTPS enforcement in production
if (IS_PRODUCTION) {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto'] !== 'https') {
      return res.redirect(301, `https://${req.headers.host}${req.url}`);
    }
    next();
  });
}

// CORS — restricted in production, open in development
app.use(cors({
  origin: IS_PRODUCTION ? process.env.ALLOWED_ORIGIN || 'https://returnmethod.app' : true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'X-Api-Key'],
}));

// Rate limiting — 100 requests per 15 minutes on API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});
app.use('/api/', apiLimiter);

// Body parsing with size limit
app.use(express.json({ limit: '50kb' }));

// ─── Request Logging Middleware ─────────────────────────
// Logs: timestamp, hashed IP, method, endpoint, status code
// HIPAA: No request bodies logged — only metadata

function hashIP(ip) {
  return createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 16);
}

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const entry = {
      timestamp: new Date().toISOString(),
      ipHash: hashIP(req.ip),
      method: req.method,
      endpoint: req.path,
      status: res.statusCode,
      durationMs: Date.now() - start,
    };
    console.log(JSON.stringify(entry));
  });
  next();
});

// ─── API Key Authentication ─────────────────────────────

function requireApiKey(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== process.env.RM_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized: invalid API key' });
  }
  next();
}

// ─── Input Validation ───────────────────────────────────

function validateCoachRequest(req, res, next) {
  const { system, messages } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required and must not be empty' });
  }

  for (const msg of messages) {
    if (!msg.role || !['user', 'assistant'].includes(msg.role)) {
      return res.status(400).json({ error: 'Each message must have a role of "user" or "assistant"' });
    }
    if (typeof msg.content !== 'string' || msg.content.length === 0 || msg.content.length > 2000) {
      return res.status(400).json({ error: 'Each message content must be a string between 1 and 2000 characters' });
    }
  }

  if (system !== undefined && (typeof system !== 'string' || system.length > 5000)) {
    return res.status(400).json({ error: 'System prompt must be a string of at most 5000 characters' });
  }

  next();
}

// ─── Anthropic Client ───────────────────────────────────

const anthropic = new Anthropic();

// ─── Supabase Admin Helper ──────────────────────────────

const SUPABASE_URL = process.env.SUPABASE_URL ?? '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

/** Verify a user JWT and return the Supabase user_id, or null if invalid */
async function getSupabaseUserId(jwt) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
        apikey: SUPABASE_SERVICE_ROLE_KEY,
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.id ?? null;
  } catch {
    return null;
  }
}

/** Delete a Supabase auth user by their UUID */
async function deleteSupabaseUser(userId) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      apikey: SUPABASE_SERVICE_ROLE_KEY,
    },
  });
  return res.ok;
}

// ─── Routes ─────────────────────────────────────────────

// Health check (public, no auth required)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Account deletion endpoint — GDPR Art.17 + Apple data deletion mandate
// Requires: X-Api-Key header + Authorization: Bearer <supabase_jwt>
app.post('/api/auth/delete-account', requireApiKey, async (req, res) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing user token' });
  }
  const jwt = authHeader.slice(7);

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    // Supabase not configured in this environment — log and return success
    // so the client still wipes local storage
    console.warn('delete-account: SUPABASE_URL or SERVICE_ROLE_KEY not set');
    return res.json({ deleted: false, reason: 'supabase_not_configured' });
  }

  const userId = await getSupabaseUserId(jwt);
  if (!userId) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const ok = await deleteSupabaseUser(userId);
  if (!ok) {
    return res.status(500).json({ error: 'Failed to delete account' });
  }

  res.json({ deleted: true });
});

// Coach endpoint
app.post('/api/coach', requireApiKey, validateCoachRequest, async (req, res) => {
  const { system, messages } = req.body;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      system,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('');

    res.json({ content: text });
  } catch (err) {
    console.error('Claude API error:', {
      status: err.status,
      type: err.error?.error?.type,
      message: IS_PRODUCTION ? undefined : err.message,
    });
    const status = err.status === 401 ? 502 : err.status >= 400 && err.status < 500 ? 502 : 502;
    res.status(status).json({ error: 'Failed to get coach response' });
  }
});

// Coach streaming endpoint
app.post('/api/coach/stream', requireApiKey, validateCoachRequest, async (req, res) => {
  const { system, messages } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const stream = anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      system,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('Claude streaming error:', {
      status: err.status,
      type: err.error?.error?.type,
      message: IS_PRODUCTION ? undefined : err.message,
    });
    res.write(
      `data: ${JSON.stringify({ error: 'Failed to get coach response' })}\n\n`
    );
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`ReturnMethod API running on port ${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('⚠ ANTHROPIC_API_KEY is not set — /api/coach will fail');
  }

  // Keep Render free-tier dyno warm — ping /health every 14 minutes
  if (IS_PRODUCTION) {
    const BACKEND_URL = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
    setInterval(() => {
      fetch(`${BACKEND_URL}/health`).catch(() => {}); // silent — just keeps dyno warm
    }, 14 * 60 * 1000);

    // Keep Supabase free-tier project active — ping auth/v1/settings daily.
    // Free-tier projects auto-pause after 7 days of inactivity, which causes
    // the iOS app to hang on the splash + sign-in screens (no timeout on auth).
    const SB_URL = process.env.SUPABASE_URL;
    const SB_ANON = process.env.SUPABASE_ANON_KEY;
    if (SB_URL && SB_ANON) {
      setInterval(() => {
        fetch(`${SB_URL}/auth/v1/settings`, {
          headers: { apikey: SB_ANON },
        }).catch(() => {});
      }, 24 * 60 * 60 * 1000);
    } else {
      console.warn('⚠ SUPABASE_URL or SUPABASE_ANON_KEY not set — keep-alive disabled');
    }
  }
});
