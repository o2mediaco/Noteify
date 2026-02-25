import { Platform } from 'react-native';
import { API_KEYS } from '../config/apiKeys';

const GOOGLE_CLOUD_VISION_API_URL = 'https://vision.googleapis.com/v1/images:annotate';

// Initialize from config, allow runtime override
let apiKey = API_KEYS.GOOGLE_CLOUD_VISION;

export function setOCRApiKey(key: string) {
  apiKey = key;
}

export function getOCRApiKey(): string {
  return apiKey;
}

/**
 * Returns true if a real API key is configured (not the placeholder).
 */
export function isOCRConfigured(): boolean {
  return !!apiKey && !apiKey.includes('YOUR_');
}

interface VisionAPIResponse {
  responses: Array<{
    textAnnotations?: Array<{
      description: string;
      locale?: string;
    }>;
    fullTextAnnotation?: {
      text: string;
    };
    error?: {
      code: number;
      message: string;
    };
  }>;
}

/**
 * Extracts text from an image using Google Cloud Vision API.
 * Supports both base64 data URIs and remote image URLs.
 */
export async function extractTextFromImage(imageSource: string): Promise<string> {
  if (!isOCRConfigured()) {
    throw new Error('Google Cloud Vision API key not configured. Update src/config/apiKeys.ts with your key.');
  }

  const requestBody = buildRequestBody(imageSource);

  const response = await fetch(`${GOOGLE_CLOUD_VISION_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `OCR request failed: ${errorData?.error?.message || response.statusText}`
    );
  }

  const data: VisionAPIResponse = await response.json();

  if (data.responses?.[0]?.error) {
    throw new Error(`Vision API error: ${data.responses[0].error.message}`);
  }

  // fullTextAnnotation gives the best structured text
  const fullText = data.responses?.[0]?.fullTextAnnotation?.text;
  if (fullText) {
    return fullText.trim();
  }

  // Fallback to the first textAnnotation (contains all detected text)
  const firstAnnotation = data.responses?.[0]?.textAnnotations?.[0]?.description;
  if (firstAnnotation) {
    return firstAnnotation.trim();
  }

  return '';
}

function buildRequestBody(imageSource: string) {
  const imagePayload: Record<string, any> = {};

  if (imageSource.startsWith('data:')) {
    // Base64 data URI — extract the base64 portion
    const base64Content = imageSource.split(',')[1];
    imagePayload.content = base64Content;
  } else if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
    // Remote URL
    imagePayload.source = { imageUri: imageSource };
  } else if (Platform.OS !== 'web') {
    // Local file URI (mobile) — we need to convert to base64
    // For now, treat as a source URI. Firebase Storage URLs will be https.
    imagePayload.source = { imageUri: imageSource };
  } else {
    // Fallback — treat as base64 content
    imagePayload.content = imageSource;
  }

  return {
    requests: [
      {
        image: imagePayload,
        features: [
          {
            type: 'TEXT_DETECTION',
            maxResults: 1,
          },
          {
            type: 'DOCUMENT_TEXT_DETECTION',
            maxResults: 1,
          },
        ],
      },
    ],
  };
}

/**
 * Validates that the OCR API key is configured and working.
 */
export async function validateOCRApiKey(key: string): Promise<boolean> {
  try {
    // Send a minimal test request
    const response = await fetch(`${GOOGLE_CLOUD_VISION_API_URL}?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            image: { content: '' },
            features: [{ type: 'TEXT_DETECTION', maxResults: 1 }],
          },
        ],
      }),
    });

    // A 200 response (even with empty result) means the key is valid
    // A 400 is expected for empty image but still means auth works
    // Only 403 means invalid key
    return response.status !== 403;
  } catch {
    return false;
  }
}
