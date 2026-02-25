/**
 * SM-2 Spaced Repetition Algorithm
 * Based on the SuperMemo 2 algorithm for optimal review scheduling.
 *
 * Quality scale (0-5):
 * 0 - Complete failure to recall
 * 1 - Incorrect response, but upon seeing the correct answer, it was remembered
 * 2 - Incorrect response, but the correct answer seemed easy to recall
 * 3 - Correct response with serious difficulty
 * 4 - Correct response after some hesitation
 * 5 - Perfect response
 */

export interface SM2Result {
  nextReviewDate: Date;
  repetitions: number;
  easeFactor: number;
  interval: number; // days
}

export interface SM2Input {
  quality: number; // 0-5
  repetitions: number;
  easeFactor: number;
  interval: number; // days
}

/**
 * Calculates the next review date and updated parameters using SM-2.
 */
export function calculateNextReview(input: SM2Input): SM2Result {
  const { quality, repetitions, easeFactor, interval } = input;

  // Clamp quality to 0-5
  const q = Math.min(5, Math.max(0, Math.round(quality)));

  let newRepetitions: number;
  let newInterval: number;
  let newEaseFactor: number;

  if (q < 3) {
    // Failed recall — reset repetitions, review again soon
    newRepetitions = 0;
    newInterval = 1;
    newEaseFactor = easeFactor; // Don't change ease factor on failure
  } else {
    // Successful recall
    newRepetitions = repetitions + 1;

    if (newRepetitions === 1) {
      newInterval = 1;
    } else if (newRepetitions === 2) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * easeFactor);
    }

    // Update ease factor
    newEaseFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  }

  // Ease factor must not go below 1.3
  newEaseFactor = Math.max(1.3, newEaseFactor);

  // Calculate next review date
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);

  return {
    nextReviewDate,
    repetitions: newRepetitions,
    easeFactor: newEaseFactor,
    interval: newInterval,
  };
}

/**
 * Converts a quiz score (0-100) to SM-2 quality (0-5).
 */
export function scoreToQuality(scorePercent: number): number {
  if (scorePercent >= 95) return 5;
  if (scorePercent >= 80) return 4;
  if (scorePercent >= 60) return 3;
  if (scorePercent >= 40) return 2;
  if (scorePercent >= 20) return 1;
  return 0;
}

/**
 * Default parameters for a new study plan item.
 */
export function getDefaultSM2Params(): Pick<SM2Input, 'repetitions' | 'easeFactor' | 'interval'> {
  return {
    repetitions: 0,
    easeFactor: 2.5,
    interval: 0,
  };
}

/**
 * Returns a mastery level (0-100) based on SM-2 parameters.
 */
export function calculateMasteryLevel(
  easeFactor: number,
  repetitions: number,
  interval: number
): number {
  // Mastery is a combination of ease, repetitions, and interval length
  const easeScore = Math.min(1, (easeFactor - 1.3) / 1.7); // 0-1 based on ease factor (1.3 to 3.0)
  const repScore = Math.min(1, repetitions / 10); // 0-1 based on reps (0-10)
  const intervalScore = Math.min(1, interval / 30); // 0-1 based on interval (0-30 days)

  // Weighted combination
  const mastery = (easeScore * 0.3 + repScore * 0.4 + intervalScore * 0.3) * 100;
  return Math.round(Math.min(100, Math.max(0, mastery)));
}

/**
 * Determines if a study plan item is due for review.
 */
export function isDueForReview(nextReviewDate: Date): boolean {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const review = new Date(nextReviewDate);
  review.setHours(0, 0, 0, 0);
  return review <= now;
}

/**
 * Returns a human-readable description of when the next review is.
 */
export function getReviewTimeDescription(nextReviewDate: Date): string {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const review = new Date(nextReviewDate);
  review.setHours(0, 0, 0, 0);

  const diffMs = review.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Due now';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < 30) return `In ${Math.round(diffDays / 7)} weeks`;
  return `In ${Math.round(diffDays / 30)} months`;
}
