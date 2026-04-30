const express = require('express');
const multer = require('multer');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB
});

const SYSTEM_PROMPT = `You extract medication information from a photo of a medication package.
Return ONLY a strict JSON object:
{
  "brand_name": "...",
  "generic_name": "..."
}

Rules:
- brand_name: the marketing/brand name printed on the box (e.g. "Tylenol", "Tempra", "Advil"). If not visible or unsure, return "".
- generic_name: the active ingredient(s) and strength if shown (e.g. "Acetaminophen 500 mg", "Ibuprofen 200 mg", "Amoxicillin"). If not visible or unsure, return "".
- Never invent. Empty strings are acceptable.
- Output JSON only, no prose, no markdown.`;

router.post('/', upload.single('image'), async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res
      .status(503)
      .json({ error: 'Camera scan is disabled — OPENAI_API_KEY is not configured on the server.' });
  }
  if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });

  const b64 = req.file.buffer.toString('base64');
  const mime = req.file.mimetype || 'image/jpeg';

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Extract brand_name and generic_name as JSON.' },
              { type: 'image_url', image_url: { url: `data:${mime};base64,${b64}` } },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error('[scan] OpenAI error:', response.status, detail);
      return res.status(502).json({ error: 'Vision API error. Check the server logs.' });
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content || '{}';
    let parsed = { brand_name: '', generic_name: '' };
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      console.error('[scan] Failed to parse model response:', content);
    }
    res.json({
      brand_name: parsed.brand_name || '',
      generic_name: parsed.generic_name || '',
    });
  } catch (err) {
    console.error('[scan] Unexpected error:', err);
    res.status(500).json({ error: err.message || 'Scan failed.' });
  }
});

module.exports = router;
