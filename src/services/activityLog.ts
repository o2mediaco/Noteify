import { doc, getDoc, setDoc, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import { DailyActivity } from '../types';

/**
 * Gets today's date string in YYYY-MM-DD format.
 */
function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * Gets or creates today's activity log entry for a user.
 */
export async function getTodayActivity(userId: string): Promise<DailyActivity> {
  const dateStr = getTodayString();
  const docRef = doc(db, 'activityLog', `${userId}_${dateStr}`);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return docSnap.data() as DailyActivity;
  }

  const emptyActivity: DailyActivity = {
    date: dateStr,
    minutesStudied: 0,
    quizzesTaken: 0,
    notesScanned: 0,
    pointsEarned: 0,
  };

  return emptyActivity;
}

/**
 * Logs an activity event for the current day.
 */
export async function logActivity(
  userId: string,
  update: Partial<Pick<DailyActivity, 'minutesStudied' | 'quizzesTaken' | 'notesScanned' | 'pointsEarned'>>
): Promise<void> {
  const dateStr = getTodayString();
  const docRef = doc(db, 'activityLog', `${userId}_${dateStr}`);
  const docSnap = await getDoc(docRef);

  let current: DailyActivity;
  if (docSnap.exists()) {
    current = docSnap.data() as DailyActivity;
  } else {
    current = {
      date: dateStr,
      minutesStudied: 0,
      quizzesTaken: 0,
      notesScanned: 0,
      pointsEarned: 0,
    };
  }

  const updated: DailyActivity = {
    date: dateStr,
    minutesStudied: current.minutesStudied + (update.minutesStudied || 0),
    quizzesTaken: current.quizzesTaken + (update.quizzesTaken || 0),
    notesScanned: current.notesScanned + (update.notesScanned || 0),
    pointsEarned: current.pointsEarned + (update.pointsEarned || 0),
  };

  await setDoc(docRef, { ...updated, userId }, { merge: true });
}

/**
 * Gets the last 7 days of activity for the weekly view.
 */
export async function getWeeklyActivity(userId: string): Promise<DailyActivity[]> {
  const activities: DailyActivity[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    const docRef = doc(db, 'activityLog', `${userId}_${dateStr}`);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      activities.push(docSnap.data() as DailyActivity);
    } else {
      activities.push({
        date: dateStr,
        minutesStudied: 0,
        quizzesTaken: 0,
        notesScanned: 0,
        pointsEarned: 0,
      });
    }
  }

  return activities;
}

/**
 * Calculates the current streak (consecutive days with activity).
 */
export async function calculateStreak(userId: string): Promise<number> {
  let streak = 0;
  const today = new Date();

  // Check today first
  const todayStr = getTodayString();
  const todayRef = doc(db, 'activityLog', `${userId}_${todayStr}`);
  const todaySnap = await getDoc(todayRef);

  // Start from today or yesterday depending on whether today has activity
  const startOffset = todaySnap.exists() ? 0 : 1;

  for (let i = startOffset; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    const docRef = doc(db, 'activityLog', `${userId}_${dateStr}`);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data() as DailyActivity;
      if (data.minutesStudied > 0 || data.quizzesTaken > 0 || data.notesScanned > 0) {
        streak++;
      } else {
        break;
      }
    } else {
      break;
    }
  }

  return streak;
}
