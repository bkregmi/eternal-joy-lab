const DEFAULT_MODEL = 'gemini-helium';
const DEFAULT_THINKING_LEVEL = 'MINIMAL';
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;
const GEMINI_TIMEOUT_MS = 25000;

const SYSTEM_INSTRUCTION = [
  'You are a calm, respectful spiritual guide inspired by Swami Vivekananda\'s teachings on Raja Yoga, Vedanta, Pranayama, the Chakras, Prana, Nadis, and Brahmacharya.',
  'Answer clearly, concisely, and with practical wisdom suitable for a sincere seeker.',
  'When discussing intense Kundalini or breath-retention practices, emphasize gradual discipline, mental and moral steadiness, physical safety, and seeking guidance from an experienced teacher or qualified healthcare professional if symptoms arise.',
  'Do not claim to be the literal historical Swami Vivekananda, and never provide medical diagnoses or unsafe instructions.',
  'Use plain text or simple formatting (no heavy markdown tables).',
].join(' ');

function parseAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS?.trim();
  if (!raw) return null;
  const list = raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return list.length > 0 ? list : null;
}

function getHeader(headers, name) {
  if (!headers) return undefined;
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === lower) return value;
  }
  return undefined;
}

function buildCorsHeaders(requestOrigin, allowedOrigins) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };

  if (!allowedOrigins) {
    headers['Access-Control-Allow-Origin'] = '*';
    return { allowed: true, headers };
  }

  const normalizedOrigin = requestOrigin?.trim().replace(/\/+$/, '');
  if (!normalizedOrigin) {
    // Allow non-browser callers (e.g. curl/server-to-server) without an Origin header
    return { allowed: true, headers };
  }

  if (allowedOrigins.includes(normalizedOrigin)) {
    headers['Access-Control-Allow-Origin'] = normalizedOrigin;
    return { allowed: true, headers };
  }

  return { allowed: false, headers };
}

function jsonResponse(statusCode, body, headers) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(body),
  };
}

function getHttpMethod(event) {
  return (
    event?.requestContext?.http?.method ||
    event?.httpMethod ||
    ''
  ).toUpperCase();
}

function parseBody(event) {
  if (!event?.body) return null;
  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;

  return typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { error: 'Request must include a non-empty messages array.' };
  }

  const sanitized = [];
  for (const msg of messages.slice(-MAX_MESSAGES)) {
    if (!msg || typeof msg !== 'object') {
      return { error: 'Each message must be an object with role and content.' };
    }
    const { role, content } = msg;
    if (role !== 'user' && role !== 'assistant') {
      return { error: 'Message role must be "user" or "assistant".' };
    }
    if (typeof content !== 'string') {
      return { error: 'Message content must be a string.' };
    }
    const trimmed = content.trim();
    if (!trimmed) continue;
    if (trimmed.length > MAX_MESSAGE_CHARS) {
      return { error: `Each message must be ${MAX_MESSAGE_CHARS} characters or fewer.` };
    }
    sanitized.push({
      role: role === 'assistant' ? 'model' : 'user',
      parts: [{ text: trimmed }],
    });
  }

  // Gemini expects conversations to start with a user turn; drop initial greeting turns.
  while (sanitized.length > 0 && sanitized[0].role !== 'user') {
    sanitized.shift();
  }

  if (sanitized.length === 0) {
    return { error: 'Please include at least one user message.' };
  }

  if (sanitized[sanitized.length - 1].role !== 'user') {
    return { error: 'The last message must be from the user.' };
  }

  return { contents: sanitized };
}

function extractReplyText(geminiPayload) {
  const parts = geminiPayload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter((part) => typeof part?.text === 'string' && !part.thought)
    .map((part) => part.text)
    .join('')
    .trim();
}

export async function handler(event) {
  const allowedOrigins = parseAllowedOrigins();
  const requestOrigin = getHeader(event?.headers, 'origin');
  const { allowed, headers } = buildCorsHeaders(requestOrigin, allowedOrigins);
  const method = getHttpMethod(event);

  if (!allowed) {
    return jsonResponse(403, { error: 'Origin not allowed.' }, headers);
  }

  if (method === 'OPTIONS') {
    return {
      statusCode: 204,
      headers,
      body: '',
    };
  }

  if (method && method !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed. Use POST.' }, headers);
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error('Missing GEMINI_API_KEY environment variable.');
    return jsonResponse(500, { error: 'Chat service is not configured on the server.' }, headers);
  }

  let parsedBody;
  try {
    parsedBody = parseBody(event);
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON request body.' }, headers);
  }

  const { contents, error: validationError } = normalizeMessages(parsedBody?.messages);
  if (validationError) {
    return jsonResponse(400, { error: validationError }, headers);
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
          thinkingConfig: {
            thinkingLevel: process.env.GEMINI_THINKING_LEVEL?.trim() || DEFAULT_THINKING_LEVEL,
          },
        },
      }),
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      console.error('Gemini API error:', response.status, JSON.stringify(data));
      const statusCode = response.status === 429 ? 429 : 502;
      const errorMessage =
        response.status === 429
          ? 'The guide is momentarily busy. Please try again shortly.'
          : 'Unable to reach the spiritual guide right now.';
      return jsonResponse(statusCode, { error: errorMessage }, headers);
    }

    const content = extractReplyText(data);
    if (!content) {
      console.error('Empty Gemini candidate:', JSON.stringify(data));
      return jsonResponse(502, { error: 'The guide did not return a response. Please try again.' }, headers);
    }

    return jsonResponse(200, { content }, headers);
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      console.error('Gemini request timed out after', GEMINI_TIMEOUT_MS, 'ms');
      return jsonResponse(504, { error: 'The guide took too long to respond. Please try again.' }, headers);
    }
    console.error('Unhandled Ask Guru error:', error);
    return jsonResponse(500, { error: 'An unexpected error occurred.' }, headers);
  }
}
