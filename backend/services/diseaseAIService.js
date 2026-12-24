// Disease AI service layer.
//
// This module connects to a real plant-disease AI backend.
// Two backends are supported (checked in order):
//
//   1. Dedicated disease API - set PLANT_DISEASE_API_URL + PLANT_DISEASE_API_KEY
//      POST { image, cropName, plantPart } must return:
//      { predictions: [{ disease, confidence }], symptoms: [], treatmentSuggestions: [], preventionTips: [] }
//
//   2. Google Gemini (free tier) - set GEMINI_API_KEY in .env
//      Get a key at https://aistudio.google.com/apikey
//      Gemini analyzes the actual plant image + farmer's description and returns
//      a JSON advisory. Default model: gemini-2.0-flash (override with
//      GEMINI_MODEL env var if needed).
//
// IMPORTANT: If no backend is configured or it fails, the controller marks the
// report as Failed. It NEVER invents disease predictions.

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// Builds the image part for a Gemini request as inline base64.
// For http(s) URLs we download the image ourselves first - Gemini cannot
// always fetch external URLs directly (hotlink protection, etc.)
const buildImagePart = async (image) => {
  const dataMatch = image.match(/^data:([^;]+);base64,(.+)$/is);
  if (dataMatch) {
    const mimeType = dataMatch[1].toLowerCase();
    // Gemini vision supports jpeg/png/webp (gif is not supported)
    const supported = ["image/jpeg", "image/png", "image/webp"];
    if (!supported.includes(mimeType)) {
      throw new Error(`Gemini does not support image type ${mimeType}`);
    }
    return {
      inline_data: { mime_type: mimeType, data: dataMatch[2] },
    };
  }

  if (/^https?:\/\//i.test(image)) {
    const response = await fetch(image, {
      headers: { "User-Agent": "FarmEasy-Backend/1.0" },
    });
    if (!response.ok) {
      throw new Error(`Could not download image (status ${response.status})`);
    }
    const contentType = (response.headers.get("content-type") || "image/jpeg")
      .split(";")[0]
      .toLowerCase();
    const supported = ["image/jpeg", "image/png", "image/webp"];
    if (!supported.includes(contentType)) {
      throw new Error(`Downloaded file is not a supported image type (${contentType})`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    // Gemini inline limit is ~20 MB request size; cap images at ~7 MB
    if (buffer.length > 7 * 1024 * 1024) {
      throw new Error("Image is too large for AI analysis (max ~7 MB)");
    }
    return {
      inline_data: { mime_type: contentType, data: buffer.toString("base64") },
    };
  }

  throw new Error("Unrecognized image format for AI analysis");
};

// Extracts the first JSON object from a Gemini text response
// (the model sometimes wraps JSON in markdown code fences)
const extractJson = (text) => {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("AI response did not contain JSON");
  return JSON.parse(match[0]);
};

// --- Backend 1: dedicated disease-detection API ---
const callDiseaseApi = async ({ image, cropName, plantPart }) => {
  const apiUrl = process.env.PLANT_DISEASE_API_URL;
  const apiKey = process.env.PLANT_DISEASE_API_KEY;

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ image, cropName, plantPart }),
  });

  if (!response.ok) {
    throw new Error(`Disease API error (status ${response.status})`);
  }

  const data = await response.json();
  return {
    predictedDisease: data.predictions?.[0]?.disease || "",
    confidenceScore: data.predictions?.[0]?.confidence ?? null,
    symptoms: data.symptoms || [],
    treatmentSuggestions: data.treatmentSuggestions || [],
    preventionTips: data.preventionTips || [],
  };
};

// --- Backend 2: Google Gemini ---
const callGemini = async ({ image, cropName, plantPart, farmerDescription }) => {
  const apiKey = process.env.GEMINI_API_KEY;

  const prompt = `You are an agricultural plant pathologist. Analyze this image of a ${cropName || "crop"} plant${plantPart ? ` (${plantPart})` : ""}.
${farmerDescription ? `Farmer's description: ${farmerDescription}` : ""}

Identify the most likely plant disease or deficiency. If the image is unclear, healthy, or not a plant, say so honestly - do NOT guess.

Respond with ONLY a JSON object in this exact format:
{
  "predictedDisease": "disease name or 'Healthy' or 'Unclear'",
  "confidenceScore": 0.0-1.0,
  "symptoms": ["..."],
  "treatmentSuggestions": ["..."],
  "preventionTips": ["..."]
}`;

  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            await buildImagePart(image),
            { text: prompt },
          ],
        },
      ],
      generationConfig: { responseMimeType: "application/json" },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini API error (status ${response.status}): ${errBody.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned an empty response");

  const parsed = extractJson(text);
  return {
    predictedDisease: parsed.predictedDisease || "",
    confidenceScore:
      typeof parsed.confidenceScore === "number" ? parsed.confidenceScore : null,
    symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
    treatmentSuggestions: Array.isArray(parsed.treatmentSuggestions)
      ? parsed.treatmentSuggestions
      : [],
    preventionTips: Array.isArray(parsed.preventionTips) ? parsed.preventionTips : [],
  };
};

// Main entry point - tries configured backends in order.
// Returns { configured: false } when nothing is set up.
const predictDisease = async ({ image, cropName, plantPart, farmerDescription }) => {
  // Backend 1: dedicated disease API (takes priority if configured)
  if (process.env.PLANT_DISEASE_API_URL && process.env.PLANT_DISEASE_API_KEY) {
    const result = await callDiseaseApi({ image, cropName, plantPart });
    return { configured: true, ...result };
  }

  // Backend 2: Google Gemini
  if (process.env.GEMINI_API_KEY) {
    const result = await callGemini({ image, cropName, plantPart, farmerDescription });
    return { configured: true, ...result };
  }

  // No AI backend configured - report honestly, do not fake results
  return { configured: false };
};

module.exports = { predictDisease };
