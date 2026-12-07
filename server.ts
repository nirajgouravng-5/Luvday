import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  // Increase payload size limit for base64 images
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // 1. Generate Birthday Caption
  app.post('/api/caption', async (req, res) => {
    try {
      const { name, age, relation, vibe, additionalInfo } = req.body;

      if (!name || typeof name !== 'string') {
        return res.status(400).json({ error: 'Name is required' });
      }

      let prompt = `
        Write a short, funny, and engaging birthday caption for ${name.trim()}.
        Relationship: ${relation || 'Friend'}.
        Vibe: ${vibe || 'Roast'}.
      `;

      if (age && String(age).trim()) {
        prompt += `\nAge turning: ${String(age).trim()}.`;
      }

      if (additionalInfo && String(additionalInfo).trim()) {
        prompt += `\nSpecific details to mention: ${String(additionalInfo).trim()}.`;
      }

      prompt += `
        Make it sound natural, punchy, and hilarious for social media.
        Maximum 2 sentences.
        Do NOT include hashtags.
        Do NOT wrap the response in quotation marks.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      const captionText = response.text?.trim() || `Happy Birthday to the legendary ${name}!`;
      return res.json({ caption: captionText });
    } catch (error: any) {
      console.error('Error generating caption on server:', error);
      return res.status(500).json({
        error: error?.message || 'Failed to generate caption. Please try again.',
      });
    }
  });

  // 2. Generate Edited Image or Graceful Fallback
  app.post('/api/edit-image', async (req, res) => {
    try {
      const { base64Image, caption, vibe } = req.body;

      if (!base64Image || typeof base64Image !== 'string') {
        return res.status(400).json({ error: 'base64Image is required' });
      }

      // Extract pure base64 and mime type
      const mimeMatch = base64Image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      const cleanBase64 = base64Image.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');

      let styleInstruction = '';
      switch (vibe) {
        case 'Roast':
          styleInstruction = "Add funny/embarrassing elements like a 'Kick Me' sign, a dunce cap, messy hair, or a background that implies a funny mishap. Keep the face realistic but surrounded by funny chaos.";
          break;
        case 'Wholesome':
          styleInstruction = 'Make it adorable but silly. Add balloons, funny party hats, confetti everywhere, and joyful celebration vibes.';
          break;
        case 'Chaotic':
          styleInstruction = 'Make it internet chaos. Laser eyes, deep-fried meme vibes, party explosions, distorted funny background. Maximum absurdity.';
          break;
        case 'Bad Poetry':
          styleInstruction = 'Make it melodramatic. Renaissance painting style accessories, dramatic lighting, roses, or cheesy romance novel cover vibes.';
          break;
        default:
          styleInstruction = 'Make it very funny and festive with party elements like giant hats and confetti.';
      }

      const prompt = `
        Edit this image to be HILARIOUS and match this birthday caption: "${caption || 'Happy Birthday!'}".
        
        Vibe/Style Instructions: ${styleInstruction}
        
        CRITICAL REQUIREMENTS FOR IDENTITY PRESERVATION:
        1. STRICTLY PRESERVE THE PERSON'S FACE AND IDENTITY.
        2. Apply humor primarily through ACCESSORIES (hats, glasses, party decor), BACKGROUND changes, and SITUATIONAL context.
        3. Make it visually comedic and festive.
      `;

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [
              {
                inlineData: {
                  data: cleanBase64,
                  mimeType: mimeType,
                },
              },
              {
                text: prompt,
              },
            ],
          },
        });

        const parts = response.candidates?.[0]?.content?.parts || [];
        for (const part of parts) {
          if (part.inlineData?.data) {
            const outMime = part.inlineData.mimeType || 'image/png';
            return res.json({
              imageUrl: `data:${outMime};base64,${part.inlineData.data}`,
              isAiEdited: true,
            });
          }
        }
      } catch (imgError: any) {
        console.warn('AI image edit model error, gracefully falling back to original image:', imgError?.message || imgError);
      }

      // Gracefully fall back to original image
      return res.json({
        imageUrl: base64Image,
        isAiEdited: false,
      });
    } catch (error: any) {
      console.error('Error in edit-image endpoint:', error);
      return res.status(500).json({
        error: error?.message || 'Failed to process image',
      });
    }
  });

  // Vite development mode vs Production static serve
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
