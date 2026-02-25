import { QuizQuestion } from '../types';
import { API_KEYS } from '../config/apiKeys';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Initialize from config, allow runtime override
let apiKey = API_KEYS.OPENAI;

export function setQuizApiKey(key: string) {
  apiKey = key;
}

export function getQuizApiKey(): string {
  return apiKey;
}

/**
 * Returns true if a real API key is configured (not the placeholder).
 */
export function isQuizConfigured(): boolean {
  return !!apiKey && !apiKey.includes('YOUR_');
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  error?: {
    message: string;
  };
}

/**
 * Generates quiz questions from extracted note text using OpenAI API.
 */
export async function generateQuiz(
  text: string,
  subject: string,
  difficulty: 'easy' | 'medium' | 'hard',
  questionCount: number = 10
): Promise<QuizQuestion[]> {
  if (!isQuizConfigured()) {
    throw new Error('OpenAI API key not configured. Update src/config/apiKeys.ts with your key.');
  }

  if (!text || text.trim().length < 20) {
    throw new Error('Not enough text to generate quiz questions. Please scan a note with more content.');
  }

  const prompt = buildPrompt(text, subject, difficulty, questionCount);

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful educational AI that creates quiz questions from study notes. Always respond with valid JSON only, no markdown formatting.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Quiz generation failed: ${errorData?.error?.message || response.statusText}`
    );
  }

  const data: OpenAIResponse = await response.json();

  if (data.error) {
    throw new Error(`OpenAI error: ${data.error.message}`);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('No response from quiz generator.');
  }

  return parseQuizResponse(content);
}

function buildPrompt(
  text: string,
  subject: string,
  difficulty: string,
  questionCount: number
): string {
  // Truncate very long texts to fit within token limits
  const maxTextLength = 3000;
  const truncatedText = text.length > maxTextLength
    ? text.substring(0, maxTextLength) + '...'
    : text;

  return `Generate ${questionCount} quiz questions from these ${subject} study notes.

Difficulty level: ${difficulty}
- easy: basic recall and definition questions
- medium: application and understanding questions
- hard: analysis, synthesis, and critical thinking questions

Study notes:
"""
${truncatedText}
"""

Respond ONLY with a JSON array of question objects. Each object must have:
- "id": unique string (q1, q2, etc.)
- "type": one of "multiple_choice", "true_false", or "fill_blank"
- "question": the question text
- "options": array of 4 strings (for multiple_choice), ["True", "False"] (for true_false), or null (for fill_blank)
- "correctAnswer": the correct answer (must exactly match one option for multiple_choice/true_false)
- "explanation": brief explanation of why the answer is correct
- "points": ${difficulty === 'easy' ? '10' : difficulty === 'medium' ? '15' : '20'}

Mix question types: approximately 60% multiple_choice, 20% true_false, 20% fill_blank.

JSON array:`;
}

function parseQuizResponse(content: string): QuizQuestion[] {
  // Strip markdown code fences if present
  let cleaned = content.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) {
      throw new Error('Response is not an array');
    }

    return parsed.map((q: any, index: number) => ({
      id: q.id || `q${index + 1}`,
      type: validateQuestionType(q.type),
      question: String(q.question || ''),
      options: Array.isArray(q.options) ? q.options.map(String) : undefined,
      correctAnswer: String(q.correctAnswer || ''),
      explanation: q.explanation ? String(q.explanation) : undefined,
      points: typeof q.points === 'number' ? q.points : 10,
    }));
  } catch (parseError) {
    throw new Error('Failed to parse quiz questions. Please try again.');
  }
}

function validateQuestionType(type: string): QuizQuestion['type'] {
  const validTypes = ['multiple_choice', 'true_false', 'fill_blank', 'short_answer'];
  if (validTypes.includes(type)) {
    return type as QuizQuestion['type'];
  }
  return 'multiple_choice';
}

/**
 * Validates that the OpenAI API key is working.
 */
export async function validateQuizApiKey(key: string): Promise<boolean> {
  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 5,
      }),
    });

    return response.status !== 401;
  } catch {
    return false;
  }
}
