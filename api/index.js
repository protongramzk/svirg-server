import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';

import { createMistral } from '@ai-sdk/mistral';
import { generateText } from 'ai';

import { SYSTEM_PROMPT } from '../system_prompt.js';

// ======================================================
// APP CACHE
// ======================================================

let app;

// ======================================================
// BUILD APP
// ======================================================

async function buildApp() {

  const fastify = Fastify({
    logger: false,

    // anti payload gede
    bodyLimit: 20 * 1024,

    // timeout koneksi
    connectionTimeout: 30000,
  });

  // ====================================================
  // PLUGINS
  // ====================================================

  await fastify.register(cors, {
    origin: '*',
  });

  await fastify.register(rateLimit, {
    max: 5,
    timeWindow: '1 minute',

    errorResponseBuilder: () => {
      return {
        success: false,
        error: 'Terlalu banyak request. Tunggu sebentar 😅',
      };
    },
  });

  // ====================================================
  // MISTRAL
  // ====================================================

  const mistral = createMistral({
    apiKey: process.env.MISTRAL_API_KEY,
  });

  // ====================================================
  // ROUTES
  // ====================================================

  fastify.get('/', async () => {
    return {
      success: true,
      message: 'Svirg AI API 🚀',
    };
  });

  fastify.post('/api/generate-document', async (request, reply) => {

    try {

      const { prompt } = request.body ?? {};

      // ================================================
      // VALIDASI
      // ================================================

      if (!prompt || typeof prompt !== 'string') {
        return reply.status(400).send({
          success: false,
          error: 'Prompt wajib berupa string',
        });
      }

      const cleanPrompt = prompt.trim();

      if (cleanPrompt.length < 3) {
        return reply.status(400).send({
          success: false,
          error: 'Prompt terlalu pendek',
        });
      }

      if (cleanPrompt.length > 4000) {
        return reply.status(400).send({
          success: false,
          error: 'Prompt terlalu panjang',
        });
      }

      // ================================================
      // GENERATE AI
      // ================================================

      const result = await generateText({
        model: mistral('ministral-3b-2512'),

        system: SYSTEM_PROMPT,

        prompt: cleanPrompt,

        maxOutputTokens: 4000,

        temperature: 0.7,
      });

      return {
        success: true,
        data: result.text,
      };

    } catch (error) {

      console.error(error);

      return reply.status(500).send({
        success: false,
        error: 'Internal server error',
      });
    }
  });

  return fastify;
}

// ======================================================
// VERCEL HANDLER
// ======================================================

export default async function handler(req, res) {

  if (!app) {

    app = await buildApp();

    await app.ready();
  }

  app.server.emit('request', req, res);
}
