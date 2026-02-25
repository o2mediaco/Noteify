import { collection, query, where, getDocs, doc, setDoc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import { StudyPlan } from '../types';
import {
  calculateNextReview,
  scoreToQuality,
  getDefaultSM2Params,
  calculateMasteryLevel,
} from './spacedRepetition';

/**
 * Gets all study plans for a user.
 */
export async function getStudyPlans(userId: string): Promise<StudyPlan[]> {
  const q = query(
    collection(db, 'studyPlans'),
    where('userId', '==', userId)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    nextReviewDate: doc.data().nextReviewDate?.toDate?.() || new Date(),
    createdAt: doc.data().createdAt?.toDate?.() || new Date(),
    lastStudied: doc.data().lastStudied?.toDate?.() || undefined,
  })) as StudyPlan[];
}

/**
 * Creates or updates a study plan for a subject when a note is scanned.
 */
export async function ensureStudyPlan(
  userId: string,
  subject: string,
  noteId: string
): Promise<string> {
  // Check if a study plan already exists for this subject
  const q = query(
    collection(db, 'studyPlans'),
    where('userId', '==', userId),
    where('subject', '==', subject)
  );

  const snapshot = await getDocs(q);

  if (snapshot.docs.length > 0) {
    // Update existing plan — add the noteId if not already present
    const existingPlan = snapshot.docs[0];
    const data = existingPlan.data();
    const noteIds: string[] = data.noteIds || [];

    if (!noteIds.includes(noteId)) {
      noteIds.push(noteId);
      await updateDoc(doc(db, 'studyPlans', existingPlan.id), { noteIds });
    }

    return existingPlan.id;
  }

  // Create new study plan
  const sm2Defaults = getDefaultSM2Params();
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + 1); // First review tomorrow

  const newPlan = {
    userId,
    subject,
    nextReviewDate: Timestamp.fromDate(nextReview),
    intervals: [1, 6],
    currentInterval: 0,
    noteIds: [noteId],
    quizIds: [] as string[],
    masteryLevel: 0,
    createdAt: Timestamp.fromDate(new Date()),
    repetitions: sm2Defaults.repetitions,
    easeFactor: sm2Defaults.easeFactor,
    interval: sm2Defaults.interval,
  };

  const docRef = await addDoc(collection(db, 'studyPlans'), newPlan);
  return docRef.id;
}

/**
 * Updates a study plan after a quiz is completed.
 */
export async function updateStudyPlanAfterQuiz(
  planId: string,
  quizId: string,
  scorePercent: number
): Promise<void> {
  const planRef = doc(db, 'studyPlans', planId);
  const planSnap = await getDocs(
    query(collection(db, 'studyPlans'), where('__name__', '==', planId))
  );

  if (planSnap.empty) return;

  const planData = planSnap.docs[0].data();

  const quality = scoreToQuality(scorePercent);
  const sm2Result = calculateNextReview({
    quality,
    repetitions: planData.repetitions || 0,
    easeFactor: planData.easeFactor || 2.5,
    interval: planData.interval || 0,
  });

  const masteryLevel = calculateMasteryLevel(
    sm2Result.easeFactor,
    sm2Result.repetitions,
    sm2Result.interval
  );

  const quizIds: string[] = planData.quizIds || [];
  if (!quizIds.includes(quizId)) {
    quizIds.push(quizId);
  }

  await updateDoc(planRef, {
    nextReviewDate: Timestamp.fromDate(sm2Result.nextReviewDate),
    repetitions: sm2Result.repetitions,
    easeFactor: sm2Result.easeFactor,
    interval: sm2Result.interval,
    masteryLevel,
    quizIds,
    lastStudied: Timestamp.fromDate(new Date()),
  });
}

/**
 * Gets study plans that are due for review.
 */
export async function getDuePlans(userId: string): Promise<StudyPlan[]> {
  const allPlans = await getStudyPlans(userId);
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  return allPlans.filter((plan) => {
    const reviewDate = new Date(plan.nextReviewDate);
    reviewDate.setHours(0, 0, 0, 0);
    return reviewDate <= now;
  });
}
