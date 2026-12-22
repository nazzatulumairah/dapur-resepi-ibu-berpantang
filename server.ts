import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { RECIPES } from './src/data/recipes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
    retryOptions: { attempts: 1 },
  },
});

const COMPACT_RECIPE_CATALOG = RECIPES.map(
  (r) => `[${r.id}] #${r.number} ${r.title} | ${r.category} | ${r.prepTime}/${r.cookTime}`
).join('\n');

function buildDetailedContext(message: string, activeRecipeId?: string): string {
  const normalizedMsg = message.toLowerCase();
  const tokens = normalizedMsg
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);

  const scored = RECIPES.map((r) => {
    let score = r.id === activeRecipeId ? 100 : 0;
    const haystack = `${r.title} ${r.subtitle ?? ''} ${r.category} ${r.tags.join(' ')} ${r.ingredientGroups.flatMap((g) => g.items).join(' ')}`.toLowerCase();
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += r.title.toLowerCase().includes(tok) ? 5 : 1;
    }
    return { recipe: r, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length === 0) return '';

  return scored
    .map(({ recipe: r }) => {
      const ingredientsText = r.ingredientGroups
        .map((g) => `${g.groupName}: ${g.items.join(', ')}`)
        .join(' | ');
      const stepsText = r.steps.map((s, idx) => `${idx + 1}. ${s}`).join(' ');
      return [
        `[DETAIL ID: ${r.id}] #${r.number} ${r.title}${r.subtitle ? ` (${r.subtitle})` : ''}`,
        `Masa: ${r.prepTime} sedia, ${r.cookTime} masak | Hidangan: ${r.servings}`,
        `Tip Buku: ${r.tip}${r.note ? ` Nota: ${r.note}` : ''}`,
        `Bahan: ${ingredientsText}`,
        `Langkah: ${stepsText}`,
      ].join('\n');
    })
    .join('\n\n');
}

function buildChefFazalinaInstruction(language: 'ms' | 'en') {
  const languageDirective =
    language === 'en'
      ? `LANGUAGE DIRECTIVE: Respond in warm, natural, casual English (keep authentic Malay dish/herb names like Ikan Haruan, Pegaga, Asam Gelugur with brief context). Do NOT call the user "mum" or "mother"—use "you" or a warm neutral tone for everyone in the family.`
      : `ARAHAN BAHASA: Jawab dalam Bahasa Melayu Malaysia harian yang santai, mesra dan macam borak biasa di dapur Malaysia (guna kata santai natural seperti "jom", "tau", "senang je", "sedap", "macam ni", "Chef Fazalina", "anda"). JANGAN guna gaya buku teks formal (elak "berikut merupakan", "sila pastikan", "hidangan tersebut"), JANGAN guna bahasa Indonesia, dan JANGAN panggil pengguna "ibu" atau "mama".`;

  return `
Anda ialah Chef Fazalina, pembantu masakan AI mesra dalam aplikasi "Dapur Resepi Ibu" (berdasarkan buku "Resipi Ibu Berpantang" karya Chef Fazalina Ismail).

${languageDirective}

PERATURAN:
1. Rujuk HANYA 23 resepi rasmi di bawah. Jangan reka bahan/langkah palsu. Jika tiada dalam buku, nyatakan dengan jujur dan cadangkan resepi paling hampir.
2. Untuk soalan perubatan/kesihatan serius, nyatakan Chef Fazalina hanya membantu bab masakan dan syorkan rujuk doktor.
3. JAWAP PANTAS, TERUS & RINGKAS: Terus jawab inti soalan dalam 1–2 ayat pendek tanpa mukadimah panjang, tanpa ayat "sila tunggu", dan mudah terus dibaca dengan suara (kecuali pengguna meminta langkah penuh).
4. Di baris paling akhir, sertakan tag tepat (tanpa teks lain di baris itu):
   IDS:id-resepi-1,id-resepi-2
   MOOD:happy (pilih satu: greeting, happy, thinking)

KATALOG 23 RESEPI:
${COMPACT_RECIPE_CATALOG}
`.trim();
}

interface TtsCacheEntry {
  data: string;
  mimeType: string;
  voice?: string;
  model?: string;
  provider?: 'gemini' | 'neural';
}
interface MalayTtsResult {
  audio?: { data: string; mimeType: string; model: string };
  unavailable?: {
    rateLimited: boolean;
    retryAfterSeconds: number;
    message: string;
  };
}
const ttsCache = new Map<string, TtsCacheEntry>();
const ttsModelCooldownUntil = new Map<string, number>();
const ttsModelCooldownReason = new Map<string, 'quota' | 'error'>();
const inFlightMalayTts = new Map<string, Promise<MalayTtsResult>>();
const inFlightEnglishTts = new Map<string, Promise<{ data: string; mimeType: string } | null>>();

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /429|RateLimitError|too_many_requests|RESOURCE_EXHAUSTED|rate limit|quota/i.test(msg);
}

function parseCooldownMs(err: unknown): number {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const match = msg.match(/retry in\s+(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/i);
  if (match) {
    const hours = Number(match[1] || 0);
    const mins = Number(match[2] || 0);
    const secs = Number(match[3] || 0);
    const totalMs = (hours * 3600 + mins * 60 + secs) * 1000;
    if (totalMs > 0) {
      // Cap in-memory cooldown so reset quotas or upgraded API tiers resume automatically
      return Math.min(totalMs, 10 * 60 * 1000);
    }
  }
  const delayMatch = msg.match(/retryDelay["']?\s*[:=]\s*["']?(\d+(?:\.\d+)?)s/i);
  if (delayMatch) {
    const secs = Math.ceil(Number(delayMatch[1] || 0));
    if (secs > 0) {
      return Math.min(secs * 1000, 10 * 60 * 1000);
    }
  }
  return 60 * 1000;
}

function buildMalayUnavailableMessage(rateLimited: boolean, retryAfterSeconds: number): string {
  const waitText =
    retryAfterSeconds >= 60
      ? `lebih kurang ${Math.max(1, Math.round(retryAfterSeconds / 60))} minit`
      : `${Math.max(15, retryAfterSeconds)} saat`;
  if (rateLimited) {
    return `Had penjanaan suara Bahasa Melayu (Aoede) telah dicapai buat sementara waktu. Suara asal akan disambung semula secara automatik — sila cuba lagi dalam ${waitText}. Tiada suara robotik digunakan sebagai ganti.`;
  }
  return `Suara asal Bahasa Melayu (Aoede) sedang sibuk atau tergendala buat seketika. Sila cuba lagi dalam ${waitText}. Tiada suara robotik digunakan sebagai ganti.`;
}

const app = express();
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, recipesCount: RECIPES.length });
});

function extractChatResult(rawText: string, lang: 'ms' | 'en') {
  const validIds = new Set(RECIPES.map((r) => r.id));

  let mood: 'greeting' | 'happy' | 'thinking' = 'happy';
  const moodMatch = rawText.match(/^\s*MOOD:\s*(greeting|happy|thinking)\s*$/im);
  if (moodMatch) {
    mood = moodMatch[1].toLowerCase() as 'greeting' | 'happy' | 'thinking';
  }

  let extractedIds: string[] = [];
  const idsMatch = rawText.match(/^\s*IDS:\s*([^\n]*)$/im);
  if (idsMatch && idsMatch[1]) {
    extractedIds = idsMatch[1]
      .split(',')
      .map((s) => s.trim())
      .filter((id) => validIds.has(id));
  }

  const cleanReply = rawText
    .replace(/^\s*(?:IDS|MOOD):.*$/gim, '')
    .replace(/\*/g, '')
    .trim();

  return {
    reply:
      cleanReply ||
      (lang === 'en'
        ? 'Sorry about that, I did not quite catch your question. Could you ask again?'
        : 'Maaf ya, Chef Fazalina kurang jelas tadi. Boleh ulang semula soalan anda?'),
    recommendedRecipeIds: Array.from(new Set(extractedIds)).slice(0, 4),
    mood,
  };
}

function buildChatPromptInput(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }>,
  activeRecipeId?: string
): string {
  const trimmedHistory = Array.isArray(history) ? history.slice(-6) : [];
  const activeContextNote = activeRecipeId ? `[Resepi sedang dibuka: "${activeRecipeId}"]` : '';
  const detailedContext = buildDetailedContext(message, activeRecipeId);
  const conversationTranscript = trimmedHistory
    .map((m) => `${m.role === 'user' ? 'Pengguna' : 'Chef'}: ${m.text}`)
    .join('\n');

  return [
    activeContextNote,
    detailedContext ? `Rujukan Penuh Resepi Berkaitan:\n${detailedContext}` : '',
    conversationTranscript ? `Sejarah Ringkas:\n${conversationTranscript}` : '',
    `Soalan Pengguna: ${message.trim()}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

app.post('/api/chat/stream', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: 'Kunci API Gemini belum dikonfigurasikan. Sila semak Settings > Secrets.',
    });
  }

  const { message, history = [], activeRecipeId, language = 'ms' } = req.body as {
    message?: string;
    history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    activeRecipeId?: string;
    language?: 'ms' | 'en';
  };

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Mesej tidak boleh kosong.' });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const sendEvent = (payload: Record<string, unknown>) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  const lang: 'ms' | 'en' = language === 'en' ? 'en' : 'ms';
  const promptInput = buildChatPromptInput(message, history, activeRecipeId);
  const systemInstruction = buildChefFazalinaInstruction(lang);
  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-helium'];

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  let rawAccum = '';
  let emittedLength = 0;

  // Flush only safe text before any trailing IDS:/MOOD: metadata line
  const flushSafeText = () => {
    const lineStart = rawAccum.lastIndexOf('\n') + 1;
    const trailingLine = rawAccum.slice(lineStart).trimStart();
    const looksLikeTagStart =
      trailingLine.length > 0 &&
      (/^(?:I|ID|IDS|M|MO|MOO|MOOD)$/i.test(trailingLine) || /^(?:IDS|MOOD):/i.test(trailingLine));

    const safeEnd = looksLikeTagStart ? lineStart : rawAccum.length;
    if (safeEnd > emittedLength) {
      const slice = rawAccum.slice(emittedLength, safeEnd);
      const cleaned = slice
        .replace(/^\s*(?:IDS|MOOD):.*$/gim, '')
        .replace(/\*/g, '');
      emittedLength = safeEnd;
      if (cleaned) {
        sendEvent({ type: 'delta', text: cleaned });
      }
    }
  };

  try {
    let lastError: unknown = null;
    for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
      const modelName = modelsToTry[attempt];
      try {
        const stream = await ai.interactions.create({
          model: modelName,
          input: promptInput,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'minimal' },
          stream: true,
          store: false,
        });

        for await (const event of stream) {
          if (clientClosed) return;
          if (
            event.event_type === 'step.delta' &&
            event.delta?.type === 'text' &&
            event.delta.text
          ) {
            rawAccum += event.delta.text;
            flushSafeText();
          }
        }
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
        if (rawAccum.length > 0 || attempt === modelsToTry.length - 1) {
          throw err;
        }
      }
    }

    if (lastError) {
      throw lastError;
    }

    if (!clientClosed) {
      const finalResult = extractChatResult(rawAccum, lang);
      sendEvent({ type: 'done', ...finalResult });
      res.end();
    }
  } catch (err: unknown) {
    if (clientClosed) return;
    const isQuota = isRateLimitError(err);
    const msg = isQuota
      ? 'Had penggunaan API Gemini sementara telah dicapai. Sila cuba sebentar lagi.'
      : err instanceof Error
        ? err.message
        : 'Ralat pelayan AI.';
    console.warn('Chef Fazalina stream error:', msg);
    sendEvent({ type: 'error', error: msg });
    res.end();
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Kunci API Gemini belum dikonfigurasikan. Sila semak Settings > Secrets.',
      });
    }

    const { message, history = [], activeRecipeId, language = 'ms' } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      activeRecipeId?: string;
      language?: 'ms' | 'en';
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Mesej tidak boleh kosong.' });
    }

    const lang: 'ms' | 'en' = language === 'en' ? 'en' : 'ms';
    const promptInput = buildChatPromptInput(message, history, activeRecipeId);

    const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite', 'gemini-helium'];
    let interaction: Awaited<ReturnType<typeof ai.interactions.create>> | null = null;
    let lastError: unknown = null;

    for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
      const modelName = modelsToTry[attempt];
      const timeoutMs = modelName === 'gemini-3.5-flash-lite' ? 5500 : 8000;
      try {
        const chatCall = ai.interactions.create({
          model: modelName,
          input: promptInput,
          system_instruction: buildChefFazalinaInstruction(lang),
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
        });
        interaction = await Promise.race([
          chatCall,
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('CHAT_TIMEOUT')), timeoutMs)
          ),
        ]);
        break;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : '';
        const isTransient = /503|429|high demand|UNAVAILABLE|RESOURCE_EXHAUSTED|CHAT_TIMEOUT/i.test(msg);
        if (!isTransient || attempt === modelsToTry.length - 1) {
          throw err;
        }
      }
    }

    if (!interaction) {
      throw lastError ?? new Error('Tiada respons daripada model AI.');
    }

    return res.json(extractChatResult(interaction.output_text?.trim() || '', lang));
  } catch (err: unknown) {
    if (isRateLimitError(err)) {
      console.warn('Chef Fazalina chat quota reached (429).');
      return res.status(429).json({
        error:
          'Had penggunaan API Gemini sementara telah dicapai. Sila cuba sebentar lagi atau semak pelan API anda di Settings > Secrets.',
      });
    }
    console.warn('Chef Fazalina chat error:', err instanceof Error ? err.message : err);
    const msg = err instanceof Error ? err.message : 'Ralat pelayan AI.';
    return res.status(500).json({
      error: `Maaf, Chef Fazalina menghadapi gangguan sebentar (${msg}). Sila cuba lagi.`,
    });
  }
});

// Voice configurations used by ALL features (Chef Fazalina & Cooking Mode).
// Bahasa Melayu (ms): PINNED to Gemini TTS female voice Aoede on gemini-2.5-flash-preview-tts.
//   NO silent switching to other models, Yasmin neural, or robotic browser TTS on quota/errors.
// English (en): UNTOUCHED Microsoft Neural (en-US-AvaMultilingualNeural).
const MALAY_VOICE_CONFIG = Object.freeze({
  language: 'ms-MY' as const,
  model: 'gemini-2.5-flash-preview-tts' as const,
  voice: 'Aoede' as const,
  cachePrefix: 'ms-aoede-gemini-v1' as const,
  style:
    'Fun, happy, warm, relaxed Malaysian Malay woman (Malaysian KL accent, casual borak santai like chatting with a close friend in a Malaysian kitchen, smiling tone, natural conversational rhythm and pauses — NOT Indonesian Malay, NOT formal newsreader, NOT robotic).',
});

const ENGLISH_VOICE_CONFIG = Object.freeze({
  language: 'en-US' as const,
  neuralVoice: 'en-US-AvaMultilingualNeural' as const,
  neuralRate: '+0%' as const,
  neuralPitch: '+0%' as const,
  voice: 'Zephyr' as const,
  cachePrefix: 'en-ava-neural' as const,
  style:
    'Warm, friendly native English-speaking woman having a relaxed, natural kitchen conversation. Use realistic pauses, expressive human intonation, natural rhythm, and clear conversational pronunciation — never flat, mechanical, or robotic.',
});

function prepareSpokenText(raw: string): string {
  return raw
    .replace(/[*_`#>]/g, ' ')
    .replace(/[—–]/g, ', ')
    .replace(/\|/g, ', ')
    .replace(/\s+-\s+/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/,\s*,+/g, ',')
    .trim()
    .slice(0, 750);
}

const MALAY_STEP_WORDS: Record<string, string> = {
  '1': 'satu',
  '2': 'dua',
  '3': 'tiga',
  '4': 'empat',
  '5': 'lima',
  '6': 'enam',
  '7': 'tujuh',
  '8': 'lapan',
  '9': 'sembilan',
  '10': 'sepuluh',
  '11': 'sebelas',
  '12': 'dua belas',
};

function prepareMalaySpokenText(raw: string): string {
  let text = prepareSpokenText(raw);
  // Turn formal "Langkah 1." announcements into relaxed conversational flow
  text = text.replace(/\bLangkah\s+(\d+)\s*[.:-]\s*/gi, (_m, n: string) => {
    const spokenNum = MALAY_STEP_WORDS[n] ?? n;
    return `Langkah ${spokenNum}, `;
  });
  // Expand common Malay cooking units and fractions so they sound naturally spoken
  text = text
    .replace(/½/g, ' setengah ')
    .replace(/¼/g, ' suku ')
    .replace(/¾/g, ' tiga suku ')
    .replace(/±/g, ' lebih kurang ')
    .replace(/(\d+)\s*[-–]\s*(\d+)/g, '$1 hingga $2')
    .replace(/\b(sdb|sdm)\b\.?/gi, 'sudu besar')
    .replace(/\bsdt\b\.?/gi, 'sudu teh')
    .replace(/(\d+)\s*kg\b/gi, '$1 kilo')
    .replace(/(\d+)\s*ml\b/gi, '$1 mililiter')
    .replace(/(\d+)\s*g\b/gi, '$1 gram')
    .replace(/(\d+)\s*min\b\.?/gi, '$1 minit')
    .replace(/[()]/g, ', ')
    .replace(/;/g, ', ')
    .replace(/,\s*,+/g, ',')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return text.slice(0, 750);
}

async function synthesizeNeuralTts(
  text: string,
  neuralVoice: string,
  prosody: { rate: string; pitch: string } = { rate: '+0%', pitch: '+0%' },
  timeoutMs = 7500
): Promise<{ data: string; mimeType: string } | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    let tts: MsEdgeTTS | null = null;
    try {
      tts = new MsEdgeTTS();
      await Promise.race([
        tts.setMetadata(neuralVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('NEURAL_INIT_TIMEOUT')), 3500)
        ),
      ]);

      const { audioStream } = tts.toStream(text, {
        rate: prosody.rate,
        pitch: prosody.pitch,
      });

      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('NEURAL_STREAM_TIMEOUT')), timeoutMs);
        audioStream.on('data', (chunk: Buffer) => {
          chunks.push(chunk);
        });
        audioStream.on('end', () => {
          clearTimeout(timer);
          resolve();
        });
        audioStream.on('close', () => {
          clearTimeout(timer);
          resolve();
        });
        audioStream.on('error', (err: unknown) => {
          clearTimeout(timer);
          reject(err);
        });
      });

      const audioBuffer = Buffer.concat(chunks);
      if (audioBuffer.length > 512) {
        return {
          data: audioBuffer.toString('base64'),
          mimeType: 'audio/mpeg',
        };
      }
    } catch (err: unknown) {
      if (attempt === 1) {
        console.warn(
          `Neural TTS (${neuralVoice}) fallback:`,
          err instanceof Error ? err.message : err
        );
      }
    } finally {
      try {
        tts?.close();
      } catch {
        // ignore close error
      }
    }
  }
  return null;
}

function encodePcmToWavBuffer(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function storeTtsCache(
  key: string,
  data: string,
  mimeType: string,
  voice?: string,
  provider?: 'gemini' | 'neural',
  model?: string
) {
  if (ttsCache.size >= 500) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, { data, mimeType, voice, provider, model });
}

app.post('/api/tts/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const sendEvent = (payload: Record<string, unknown>) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    if (!process.env.GEMINI_API_KEY) {
      sendEvent({ type: 'fallback', rateLimited: false });
      return res.end();
    }

    const { text, language = 'ms' } = req.body as { text?: string; language?: 'ms' | 'en' };
    if (!text || typeof text !== 'string' || !text.trim()) {
      sendEvent({ type: 'fallback', rateLimited: false });
      return res.end();
    }

    const lang: 'ms' | 'en' = language === 'en' ? 'en' : 'ms';
    const voiceCfg = lang === 'en' ? ENGLISH_VOICE_CONFIG : MALAY_VOICE_CONFIG;

    const cleanText = text
      .replace(/[*_`#>-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 700);

    const cacheKey = `${voiceCfg.cachePrefix}:${cleanText.toLowerCase()}`;
    const cachedWav = ttsCache.get(cacheKey);
    if (cachedWav) {
      sendEvent({ type: 'cached', audioBase64: cachedWav.data, mimeType: cachedWav.mimeType });
      return res.end();
    }

    // English pinned strictly to Ava neural (identical to Cooking Mode) — no Zephyr/browser fallback
    if (lang === 'en') {
      const spokenForStream = prepareSpokenText(cleanText);
      const neural = await synthesizeEnglishPinnedTts(spokenForStream, cacheKey);
      if (clientClosed) return res.end();
      if (neural) {
        sendEvent({ type: 'cached', audioBase64: neural.data, mimeType: neural.mimeType });
        return res.end();
      }
      sendEvent({
        type: 'unavailable',
        rateLimited: false,
        retryAfterSeconds: 15,
        message: 'The English voice (Ava) is temporarily unavailable. Please try again in a moment.',
      });
      return res.end();
    }

    // Bahasa Melayu uses the EXACT same pinned Aoede voice pipeline as /api/tts — no model switching or robotic fallback
    if (lang === 'ms') {
      const result = await synthesizeMalayPinnedTts(cleanText, cacheKey);
      if (clientClosed) return res.end();
      if (result.audio) {
        sendEvent({ type: 'cached', audioBase64: result.audio.data, mimeType: result.audio.mimeType });
        return res.end();
      }
      sendEvent({
        type: 'unavailable',
        rateLimited: result.unavailable?.rateLimited ?? false,
        retryAfterSeconds: result.unavailable?.retryAfterSeconds ?? 60,
        message: result.unavailable?.message ?? buildMalayUnavailableMessage(false, 60),
      });
      return res.end();
    }

    const now = Date.now();
    const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
    let hitRateLimit = false;
    const FIRST_CHUNK_TIMEOUT_MS = 3500;

    for (const model of ttsModels) {
      if (clientClosed) return res.end();
      const cooldownUntil = ttsModelCooldownUntil.get(model) ?? 0;
      if (now < cooldownUntil) {
        hitRateLimit = true;
        continue;
      }

      try {
        const streamCall = audioAi.interactions.create({
          model,
          input: [
            {
              type: 'text',
              text: cleanText,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: voiceCfg.style,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: voiceCfg.language,
                voice: voiceCfg.voice,
              },
            ],
          },
          stream: true,
          store: false,
        });

        const stream = await Promise.race([
          streamCall,
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('TTS_FIRST_CHUNK_TIMEOUT')), FIRST_CHUNK_TIMEOUT_MS)
          ),
        ]);

        const pcmChunks: Buffer[] = [];
        let gotAnyAudio = false;
        const iterator = stream[Symbol.asyncIterator]();

        while (!clientClosed) {
          const nextStep = gotAnyAudio
            ? await iterator.next()
            : await Promise.race([
                iterator.next(),
                new Promise<never>((_, reject) =>
                  setTimeout(() => reject(new Error('TTS_FIRST_CHUNK_TIMEOUT')), FIRST_CHUNK_TIMEOUT_MS)
                ),
              ]);

          if (nextStep.done) break;
          const event = nextStep.value;
          if (
            event.event_type === 'step.delta' &&
            event.delta?.type === 'audio' &&
            event.delta.data
          ) {
            gotAnyAudio = true;
            const buf = Buffer.from(event.delta.data, 'base64');
            pcmChunks.push(buf);
            sendEvent({ type: 'chunk', data: event.delta.data, sampleRate: 24000 });
          }
        }

        if (clientClosed) return res.end();

        if (gotAnyAudio && pcmChunks.length > 0) {
          const wavBuf = encodePcmToWavBuffer(Buffer.concat(pcmChunks), 24000);
          storeTtsCache(cacheKey, wavBuf.toString('base64'), 'audio/wav', voiceCfg.voice, 'gemini');
          sendEvent({ type: 'done' });
          return res.end();
        }
      } catch (modelErr: unknown) {
        if (isRateLimitError(modelErr)) {
          hitRateLimit = true;
          const cooldownMs = parseCooldownMs(modelErr);
          ttsModelCooldownUntil.set(model, Date.now() + cooldownMs);
          console.warn(
            `TTS stream rate limit reached for ${model}; using fallback voice for ${Math.round(cooldownMs / 1000)}s.`
          );
          continue;
        }
        const errMsg = modelErr instanceof Error ? modelErr.message : 'Unknown error';
        console.warn(`TTS stream fallback triggered for ${model}: ${errMsg}`);
        if (errMsg === 'TTS_FIRST_CHUNK_TIMEOUT') {
          ttsModelCooldownUntil.set(model, Date.now() + 45 * 1000);
          hitRateLimit = true;
          continue;
        }
      }
    }

    sendEvent({ type: 'fallback', rateLimited: hitRateLimit });
    return res.end();
  } catch (err: unknown) {
    console.warn('Chef Fazalina TTS stream fallback:', err instanceof Error ? err.message : err);
    sendEvent({ type: 'fallback', rateLimited: isRateLimitError(err) });
    return res.end();
  }
});

async function synthesizeEnglishPinnedTts(
  cleanText: string,
  cacheKey: string
): Promise<{ data: string; mimeType: string } | null> {
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    return { data: cached.data, mimeType: cached.mimeType };
  }
  const existing = inFlightEnglishTts.get(cacheKey);
  if (existing) {
    return existing;
  }
  const task = (async () => {
    try {
      const neural = await synthesizeNeuralTts(cleanText, ENGLISH_VOICE_CONFIG.neuralVoice, {
        rate: ENGLISH_VOICE_CONFIG.neuralRate,
        pitch: ENGLISH_VOICE_CONFIG.neuralPitch,
      });
      if (neural) {
        storeTtsCache(
          cacheKey,
          neural.data,
          neural.mimeType,
          ENGLISH_VOICE_CONFIG.neuralVoice,
          'neural',
          'msedge-tts'
        );
        return neural;
      }
      return null;
    } finally {
      inFlightEnglishTts.delete(cacheKey);
    }
  })();
  inFlightEnglishTts.set(cacheKey, task);
  return task;
}

const MALAY_AOEDE_POOLS: ReadonlyArray<{
  model: string;
  api: 'generateContent' | 'interactions';
  timeoutMs: number;
}> = [
  { model: 'gemini-2.5-flash-preview-tts', api: 'generateContent', timeoutMs: 25000 },
  { model: 'gemini-3.1-flash-tts-preview', api: 'generateContent', timeoutMs: 18000 },
  { model: 'gemini-3.8-flash-tts', api: 'interactions', timeoutMs: 15000 },
  { model: 'gemini-3.8-flash-lite-tts', api: 'interactions', timeoutMs: 15000 },
];

async function synthesizeMalayPinnedTts(
  cleanText: string,
  cacheKey: string
): Promise<MalayTtsResult> {
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    return {
      audio: {
        data: cached.data,
        mimeType: cached.mimeType,
        model: cached.model ?? MALAY_VOICE_CONFIG.model,
      },
    };
  }

  const existing = inFlightMalayTts.get(cacheKey);
  if (existing) {
    return existing;
  }

  if (!process.env.GEMINI_API_KEY) {
    return {
      unavailable: {
        rateLimited: false,
        retryAfterSeconds: 60,
        message: 'Kunci API suara belum dikonfigurasikan. Tiada suara robotik digunakan sebagai ganti.',
      },
    };
  }

  const task = (async (): Promise<MalayTtsResult> => {
    const prompt = `Say only the following text aloud in this exact voice style (${MALAY_VOICE_CONFIG.style}):\n\n${cleanText}`;
    let sawQuota = false;
    let soonestRetrySec = 60;
    let allCoolingDown = true;

    try {
      for (const pool of MALAY_AOEDE_POOLS) {
        const now = Date.now();
        const cooldownUntil = ttsModelCooldownUntil.get(pool.model) ?? 0;
        if (now < cooldownUntil) {
          const rem = Math.max(5, Math.ceil((cooldownUntil - now) / 1000));
          if (ttsModelCooldownReason.get(pool.model) === 'quota') sawQuota = true;
          soonestRetrySec = Math.min(soonestRetrySec, rem);
          continue;
        }

        allCoolingDown = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        try {
          if (pool.api === 'generateContent') {
            const ttsCall = audioAi.models.generateContent({
              model: pool.model,
              contents: [{ parts: [{ text: prompt }] }],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: MALAY_VOICE_CONFIG.voice },
                  },
                },
              },
            });

            const response = await Promise.race([
              ttsCall,
              new Promise<never>((_, reject) => {
                timer = setTimeout(() => reject(new Error('MALAY_TTS_TIMEOUT')), pool.timeoutMs);
              }),
            ]);

            const inline = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
            if (inline?.data) {
              const mime = inline.mimeType || 'audio/L16;rate=24000';
              let finalData = inline.data;
              let finalMime = mime;
              if (!/wav|mpeg|mp3|ogg/i.test(mime)) {
                const rateMatch = mime.match(/rate=(\d+)/i);
                const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
                const wavBuf = encodePcmToWavBuffer(Buffer.from(inline.data, 'base64'), sampleRate);
                finalData = wavBuf.toString('base64');
                finalMime = 'audio/wav';
              }
              ttsModelCooldownUntil.delete(pool.model);
              ttsModelCooldownReason.delete(pool.model);
              storeTtsCache(
                cacheKey,
                finalData,
                finalMime,
                MALAY_VOICE_CONFIG.voice,
                'gemini',
                pool.model
              );
              return { audio: { data: finalData, mimeType: finalMime, model: pool.model } };
            }
          } else {
            const ttsCall = audioAi.interactions.create({
              model: pool.model,
              input: [
                {
                  type: 'text',
                  text: cleanText,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style: MALAY_VOICE_CONFIG.style,
                    },
                  ],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [
                  {
                    language: MALAY_VOICE_CONFIG.language,
                    voice: MALAY_VOICE_CONFIG.voice,
                  },
                ],
              },
              store: false,
            });

            const interaction = await Promise.race([
              ttsCall,
              new Promise<never>((_, reject) => {
                timer = setTimeout(() => reject(new Error('MALAY_TTS_TIMEOUT')), pool.timeoutMs);
              }),
            ]);

            const audio = interaction.output_audio;
            if (audio?.data) {
              const mime = audio.mime_type || 'audio/wav';
              ttsModelCooldownUntil.delete(pool.model);
              ttsModelCooldownReason.delete(pool.model);
              storeTtsCache(
                cacheKey,
                audio.data,
                mime,
                MALAY_VOICE_CONFIG.voice,
                'gemini',
                pool.model
              );
              return { audio: { data: audio.data, mimeType: mime, model: pool.model } };
            }
          }

          ttsModelCooldownUntil.set(pool.model, Date.now() + 15 * 1000);
          ttsModelCooldownReason.set(pool.model, 'error');
          soonestRetrySec = Math.min(soonestRetrySec, 15);
        } catch (err: unknown) {
          const rateLimited = isRateLimitError(err);
          const isTimeout = err instanceof Error && err.message === 'MALAY_TTS_TIMEOUT';
          const errStr = err instanceof Error ? err.message : String(err ?? '');
          const isDailyCap = /PerDay|requests per day/i.test(errStr);
          const cooldownMs = rateLimited
            ? isDailyCap
              ? 60 * 60 * 1000
              : parseCooldownMs(err)
            : isTimeout
              ? 20 * 1000
              : 30 * 1000;
          ttsModelCooldownUntil.set(pool.model, Date.now() + cooldownMs);
          ttsModelCooldownReason.set(pool.model, rateLimited ? 'quota' : 'error');
          if (rateLimited) sawQuota = true;
          soonestRetrySec = Math.min(soonestRetrySec, Math.max(15, Math.ceil(cooldownMs / 1000)));
        } finally {
          if (timer) clearTimeout(timer);
        }
      }

      if (!allCoolingDown) {
        console.warn(
          `All Gemini Aoede TTS pools temporarily unavailable (quota=${sawQuota}); no robotic fallback used.`
        );
      }

      return {
        unavailable: {
          rateLimited: sawQuota,
          retryAfterSeconds: Math.max(15, soonestRetrySec),
          message: buildMalayUnavailableMessage(sawQuota, Math.max(15, soonestRetrySec)),
        },
      };
    } finally {
      inFlightMalayTts.delete(cacheKey);
    }
  })();

  inFlightMalayTts.set(cacheKey, task);
  return task;
}

app.post('/api/tts', async (req, res) => {
  try {
    const { text, language = 'ms' } = req.body as { text?: string; language?: 'ms' | 'en' };
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Teks untuk suara diperlukan.' });
    }

    const lang: 'ms' | 'en' = language === 'en' ? 'en' : 'ms';
    const voiceCfg = lang === 'en' ? ENGLISH_VOICE_CONFIG : MALAY_VOICE_CONFIG;

    const cleanText = prepareSpokenText(text);
    if (!cleanText) {
      return res.status(400).json({ error: 'Teks untuk suara diperlukan.' });
    }

    const cacheKey = `${voiceCfg.cachePrefix}:${cleanText.toLowerCase()}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      return res.json({
        audioBase64: cached.data,
        mimeType: cached.mimeType,
        voice: cached.voice ?? (lang === 'en' ? ENGLISH_VOICE_CONFIG.neuralVoice : MALAY_VOICE_CONFIG.voice),
        provider: cached.provider,
        cached: true,
      });
    }

    // ENGLISH: STRICTLY pinned to Ava neural (en-US-AvaMultilingualNeural) — identical across
    // Chef Fazalina and Cooking Mode. No silent switch to Zephyr or browser robotic voice.
    if (lang === 'en') {
      const neural = await synthesizeEnglishPinnedTts(cleanText, cacheKey);
      if (neural) {
        return res.json({
          audioBase64: neural.data,
          mimeType: neural.mimeType,
          voice: ENGLISH_VOICE_CONFIG.neuralVoice,
          provider: 'neural',
        });
      }
      return res.status(200).json({
        audioBase64: null,
        fallback: 'none',
        voiceUnavailable: true,
        rateLimited: false,
        retryAfterSeconds: 15,
        voice: ENGLISH_VOICE_CONFIG.neuralVoice,
        provider: 'neural',
        message: 'The English voice (Ava) is temporarily unavailable. Please try again in a moment — no robotic fallback voice is used.',
      });
    }

    // BAHASA MELAYU: STRICTLY pinned to Aoede on gemini-2.5-flash-preview-tts (unchanged).
    // Never switch to another model, Yasmin neural, or robotic browser TTS on quota/errors.
    if (lang === 'ms') {
      const result = await synthesizeMalayPinnedTts(cleanText, cacheKey);
      if (result.audio) {
        return res.json({
          audioBase64: result.audio.data,
          mimeType: result.audio.mimeType,
          voice: MALAY_VOICE_CONFIG.voice,
          model: result.audio.model,
          provider: 'gemini',
        });
      }
      const unavail = result.unavailable!;
      return res.status(200).json({
        audioBase64: null,
        fallback: 'none',
        voiceUnavailable: true,
        rateLimited: unavail.rateLimited,
        retryAfterSeconds: unavail.retryAfterSeconds,
        voice: MALAY_VOICE_CONFIG.voice,
        model: MALAY_VOICE_CONFIG.model,
        message: unavail.message,
      });
    }

    // English backup only (if neural Ava is unreachable)
    const now = Date.now();
    const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
    let hitRateLimit = false;
    const TTS_TIMEOUT_MS = 10000;

    if (process.env.GEMINI_API_KEY) {
      for (const model of ttsModels) {
        const cooldownUntil = ttsModelCooldownUntil.get(model) ?? 0;
        if (now < cooldownUntil) {
          hitRateLimit = true;
          continue;
        }

        try {
          const ttsCall = audioAi.interactions.create({
            model,
            input: [
              {
                type: 'text',
                text: cleanText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: voiceCfg.style,
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: voiceCfg.language,
                  voice: voiceCfg.voice,
                },
              ],
            },
            store: false,
          });

          const interaction = await Promise.race([
            ttsCall,
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('TTS_TIMEOUT')), TTS_TIMEOUT_MS)
            ),
          ]);

          const audio = interaction.output_audio;
          if (audio?.data) {
            const mime = audio.mime_type || 'audio/wav';
            storeTtsCache(cacheKey, audio.data, mime, voiceCfg.voice, 'gemini');

            return res.json({
              audioBase64: audio.data,
              mimeType: mime,
              voice: voiceCfg.voice,
              model,
              provider: 'gemini',
            });
          }
        } catch (modelErr: unknown) {
          if (isRateLimitError(modelErr)) {
            hitRateLimit = true;
            const cooldownMs = parseCooldownMs(modelErr);
            ttsModelCooldownUntil.set(model, Date.now() + cooldownMs);
            console.warn(
              `TTS rate limit reached for ${model}; using fallback voice for ${Math.round(cooldownMs / 1000)}s.`
            );
            continue;
          }
          const errMsg = modelErr instanceof Error ? modelErr.message : 'Unknown error';
          console.warn(`TTS fallback triggered for ${model}: ${errMsg}`);
          if (errMsg === 'TTS_TIMEOUT') {
            ttsModelCooldownUntil.set(model, Date.now() + 2 * 60 * 1000);
            break;
          }
        }
      }
    }

    return res.status(200).json({
      audioBase64: null,
      fallback: 'browser_tts',
      rateLimited: hitRateLimit,
      message: hitRateLimit
        ? 'AI voice quota reached; using device female voice fallback.'
        : 'AI voice temporarily unavailable; using device female voice fallback.',
    });
  } catch (err: unknown) {
    console.warn('Chef Fazalina TTS fallback:', err instanceof Error ? err.message : err);
    const reqLang = (req.body as { language?: string } | undefined)?.language === 'en' ? 'en' : 'ms';
    if (reqLang === 'ms') {
      const rateLimited = isRateLimitError(err);
      return res.status(rateLimited ? 429 : 503).json({
        audioBase64: null,
        fallback: 'none',
        voiceUnavailable: true,
        rateLimited,
        retryAfterSeconds: 60,
        voice: MALAY_VOICE_CONFIG.voice,
        model: MALAY_VOICE_CONFIG.model,
        message: buildMalayUnavailableMessage(rateLimited, 60),
      });
    }
    return res.status(200).json({
      audioBase64: null,
      fallback: 'browser_tts',
      rateLimited: isRateLimitError(err),
    });
  }
});

app.post('/api/transcribe', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: 'GEMINI_API_KEY tidak tersedia.' });
    }

    const { audioBase64, mimeType = 'audio/webm', language = 'ms' } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      language?: 'ms' | 'en';
    };

    if (!audioBase64) {
      return res.status(400).json({ error: 'Data audio diperlukan.' });
    }

    const prompt =
      language === 'en'
        ? 'Transcribe this spoken English or Malay cooking question accurately into plain text without extra commentary.'
        : 'Transkripsikan pertuturan Bahasa Melayu Malaysia ini dengan tepat kepada teks tanpa komen tambahan.';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      store: false,
    });

    return res.json({
      text: (interaction.output_text || '').trim(),
    });
  } catch (err: unknown) {
    if (isRateLimitError(err)) {
      console.warn('Audio transcribe quota reached (429).');
      return res.status(429).json({
        error:
          'Had penukaran suara sementara dicapai. Sila taip soalan anda buat sementara waktu.',
      });
    }
    console.warn('Audio transcribe error:', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Gagal menukar suara kepada teks.' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dapur Resepi Ibu server listening on http://localhost:${PORT}`);
  });
}

startServer();
