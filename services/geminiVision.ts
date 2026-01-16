import { GoogleGenerativeAI } from '@google/generative-ai';
import { VisionMode } from '../types';

const MODEL_ID = 'gemini-1.5-pro';

const prompts: Record<VisionMode, string> = {
  culture: [
    'You are a clinical microbiology bench assistant.',
    'Interpret the uploaded image (Gram stain, plate culture, or biochemical gallery).',
    'Provide concise, structured output:',
    '1) Visual summary: stain, colony color/hemolysis, morphology, gallery reactions.',
    '2) Likely Gram reaction + cell shape.',
    '3) Top 3 leading organisms (with short rationale).',
    '4) What MicrobeMap answer should the user click/type next (one line, if confident).',
    '5) Suggested confirmatory tests.',
    'If any antibiotic disks/CMI strips are visible, note them but do not fully interpret here (leave for AST mode).',
  ].join(' '),
  ast: [
    'You are a clinical microbiology AST reader.',
    'Read the antibiotic sensitivity image (disk diffusion or MIC/CMI strip).',
    'Return a short table: antibiotic, measurement (zone mm or MIC), and qualitative call (S/I/R) using common CLSI/EUCAST adult systemic breakpoints.',
    'If the scale is unclear, state that measurements are approximate.',
    'Flag notable resistance phenotypes (e.g., ESBL, MRSA, CRE) when supported by the pattern.',
    'End with a one-line therapy caution (do not prescribe).',
  ].join(' '),
};

let cachedModel: ReturnType<GoogleGenerativeAI['getGenerativeModel']> | null = null;

const getModel = () => {
  if (cachedModel) return cachedModel;
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing Gemini API key. Set VITE_GEMINI_API_KEY in your .env.local file.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  cachedModel = genAI.getGenerativeModel({ model: MODEL_ID });
  return cachedModel;
};

const fileToBase64 = async (file: File) => {
  const buffer = await file.arrayBuffer();
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
};

export const analyzeImageWithGemini = async (file: File, mode: VisionMode) => {
  const model = getModel();
  const base64Data = await fileToBase64(file);
  const prompt = prompts[mode];

  const result = await model.generateContent([
    { text: prompt },
    { inlineData: { data: base64Data, mimeType: file.type || 'image/png' } },
  ]);

  return result.response.text() || 'No analysis generated.';
};
