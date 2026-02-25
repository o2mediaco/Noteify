/* ============================================
   NOTEIFY MOCK DATA
   ============================================ */

const NOTEIFY = {
  user: {
    name: "Ava H.",
    firstName: "Ava",
    avatar: "assets/images/avatars/ava.png",
    level: 1,
    levelTitle: "Beginner",
    xp: 1240,
    xpToNext: 2000,
    sandDollars: 1250,
    streak: 7,
    friends: 8,
    accuracy: 82,
    quizzesCompleted: 23,
    totalStudyMinutes: 480,
    joinDate: "2025-09-15",
    weekStreak: [true, true, true, false, true, true, true],
    notifications: 3
  },

  quests: [
    { id: 1, title: "Complete 3 Quizzes", progress: 1, target: 3, reward: 50, rewardType: "xp", icon: "quiz" },
    { id: 2, title: "Study for 15 minutes", progress: 8, target: 15, reward: 30, rewardType: "xp", icon: "clock" },
    { id: 3, title: "Review 10 flashcards", progress: 10, target: 10, reward: 25, rewardType: "sand-dollars", icon: "cards", completed: true }
  ],

  recentActivity: [
    { id: 1, text: "Completed Unit 1 Quiz", detail: "85% accuracy", time: "2 hours ago", icon: "check" },
    { id: 2, text: "Earned Perfect Streak badge", detail: "7-day streak!", time: "Yesterday", icon: "badge" },
    { id: 3, text: "Started Unit 2 - Algebra", detail: "New journey begun", time: "2 days ago", icon: "rocket" }
  ],

  friends: [
    { id: 1, name: "Bob W.", avatar: "assets/images/avatars/default.png", mutuals: 3, source: "Found in contacts", activity: "Working on Math 7A", status: "online" },
    { id: 2, name: "Fred F.", avatar: "assets/images/avatars/default.png", mutuals: 5, source: "Found in contacts", activity: "Reviewing Science 8B", status: "online" },
    { id: 3, name: "Tina M.", avatar: "assets/images/avatars/default.png", mutuals: 2, source: "From school", activity: "Completed History quiz", status: "offline" },
    { id: 4, name: "Pubert G.", avatar: "assets/images/avatars/default.png", mutuals: 1, source: "Found in contacts", activity: "Working on Math 7A", status: "online" },
    { id: 5, name: "Lisa R.", avatar: "assets/images/avatars/default.png", mutuals: 4, source: "From school", activity: "Studying English 9A", status: "offline" },
    { id: 6, name: "Marcus D.", avatar: "assets/images/avatars/default.png", mutuals: 2, source: "Found in contacts", activity: "On a 14-day streak", status: "online" },
    { id: 7, name: "Jenny K.", avatar: "assets/images/avatars/default.png", mutuals: 6, source: "From school", activity: "Just earned Night Owl badge", status: "offline" },
    { id: 8, name: "Omar S.", avatar: "assets/images/avatars/default.png", mutuals: 3, source: "Found in contacts", activity: "Reviewing Geometry notes", status: "online" }
  ],

  friendRequests: [
    { id: 10, name: "Sam K.", avatar: "assets/images/avatars/default.png", mutuals: 2, message: "Hey, we're in the same class!" },
    { id: 11, name: "Jordan L.", avatar: "assets/images/avatars/default.png", mutuals: 4, message: "Let's study together!" },
    { id: 12, name: "Casey P.", avatar: "assets/images/avatars/default.png", mutuals: 1, message: "" }
  ],

  badges: [
    { id: "perfect-streak", name: "Perfect Streak", desc: "Maintain a 7-day study streak", unlocked: true, earnedDate: "2025-11-02", color: "#f59e0b", icon: "flame" },
    { id: "rising-sand-dollars", name: "Rising Sand Dollars", desc: "Earn 1,000 Sand Dollars", unlocked: true, earnedDate: "2025-10-20", color: "#236477", icon: "coins" },
    { id: "perfect-finish", name: "Perfect Finish", desc: "Score 100% on any quiz", unlocked: true, earnedDate: "2025-11-10", color: "#7dad3e", icon: "star" },
    { id: "fixer-upper", name: "Fixer Upper", desc: "Improve a quiz score by retaking it", unlocked: false, progress: 0, target: 1, color: "#d97706", icon: "wrench" },
    { id: "early-bird", name: "Early Bird", desc: "Study before 7 AM", unlocked: false, progress: 0, target: 1, color: "#f472b6", icon: "sun" },
    { id: "night-owl", name: "Night Owl", desc: "Study after 11 PM", unlocked: false, progress: 0, target: 1, color: "#6366f1", icon: "moon" },
    { id: "party-animal", name: "Party Animal", desc: "Study with 3 friends in one week", unlocked: false, progress: 1, target: 3, color: "#ec4899", icon: "party" },
    { id: "social-butterfly", name: "Social Butterfly", desc: "Add 10 friends", unlocked: false, progress: 8, target: 10, color: "#14b8a6", icon: "people" }
  ],

  leaderboard: [
    { rank: 1, name: "Carys W.", avatar: "assets/images/avatars/default.png", streak: 103, xpThisWeek: 2450, change: 0 },
    { rank: 2, name: "Aliya H.", avatar: "assets/images/avatars/default.png", streak: 67, xpThisWeek: 1890, change: 1 },
    { rank: 3, name: "Ava H.", avatar: "assets/images/avatars/default.png", streak: 41, xpThisWeek: 1240, change: -1, isCurrentUser: true },
    { rank: 4, name: "Lea P.", avatar: "assets/images/avatars/default.png", streak: 56, xpThisWeek: 1100, change: 2 },
    { rank: 5, name: "Aimee N.", avatar: "assets/images/avatars/default.png", streak: 267, xpThisWeek: 980, change: -1 },
    { rank: 6, name: "Sophie F.", avatar: "assets/images/avatars/default.png", streak: 2, xpThisWeek: 870, change: 0 },
    { rank: 7, name: "Liam T.", avatar: "assets/images/avatars/default.png", streak: 34, xpThisWeek: 750, change: 3 },
    { rank: 8, name: "Noah R.", avatar: "assets/images/avatars/default.png", streak: 12, xpThisWeek: 620, change: -2 },
    { rank: 9, name: "Emma C.", avatar: "assets/images/avatars/default.png", streak: 8, xpThisWeek: 510, change: 0 },
    { rank: 10, name: "James B.", avatar: "assets/images/avatars/default.png", streak: 5, xpThisWeek: 440, change: -1 }
  ],

  journeyUnits: [
    {
      id: 1, title: "Unit 1 — Geometry", subject: "Math 7A", progress: 75, expanded: true,
      levels: [
        { id: 1, topic: "2D Shapes", state: "completed", accuracy: 92, xpEarned: 120, timeSpent: "12 min" },
        { id: 2, topic: "3D Shapes", state: "completed", accuracy: 88, xpEarned: 110, timeSpent: "15 min" },
        { id: 3, topic: "Transformations", state: "current", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 4, topic: "Area & Volume", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 5, topic: "Logical Reasoning", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null }
      ]
    },
    {
      id: 2, title: "Unit 2 — Algebra", subject: "Math 7A", progress: 0, expanded: false,
      levels: [
        { id: 6, topic: "Variables & Expressions", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 7, topic: "Equations", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 8, topic: "Inequalities", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 9, topic: "Word Problems", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null }
      ]
    },
    {
      id: 3, title: "Unit 3 — Cell Biology", subject: "Science 8B", progress: 0, expanded: false,
      levels: [
        { id: 10, topic: "Cell Structure", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 11, topic: "Cell Division", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 12, topic: "Photosynthesis", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null },
        { id: 13, topic: "Respiration", state: "locked", accuracy: null, xpEarned: 0, timeSpent: null }
      ]
    }
  ],

  shopItems: [
    { id: 1, name: "Streak Freeze", desc: "Protect your streak for one day", price: 50, category: "power-ups", icon: "freeze" },
    { id: 2, name: "Double XP (1hr)", desc: "Earn double XP for one hour", price: 100, category: "power-ups", icon: "lightning" },
    { id: 3, name: "Streak Repair", desc: "Restore a lost streak", price: 200, category: "power-ups", icon: "repair" },
    { id: 4, name: "Ocean Theme", desc: "Customize your profile with ocean vibes", price: 150, category: "cosmetics", icon: "palette" },
    { id: 5, name: "Galaxy Theme", desc: "Space-themed profile background", price: 200, category: "cosmetics", icon: "palette" },
    { id: 6, name: "Golden Frame", desc: "A golden frame for your avatar", price: 300, category: "cosmetics", icon: "frame" },
    { id: 7, name: "Geometry Quiz Pack", desc: "20 extra geometry practice questions", price: 75, category: "quiz-packs", icon: "quiz" },
    { id: 8, name: "Algebra Quiz Pack", desc: "20 extra algebra practice questions", price: 75, category: "quiz-packs", icon: "quiz" },
    { id: 9, name: "Science Quiz Pack", desc: "20 extra science practice questions", price: 75, category: "quiz-packs", icon: "quiz" }
  ],

  notes: [
    { id: 1, title: "Chapter 3 — Triangles", subject: "Math 7A", folder: "Math 7A", date: "2025-11-08", pages: 4, preview: "Properties of triangles, Pythagorean theorem, triangle inequality..." },
    { id: 2, title: "Cell Division Notes", subject: "Science 8B", folder: "Science 8B", date: "2025-11-05", pages: 6, preview: "Mitosis and meiosis phases, cell cycle checkpoints..." },
    { id: 3, title: "Chapter 5 — Circles", subject: "Math 7A", folder: "Math 7A", date: "2025-11-01", pages: 3, preview: "Circumference, area, arc length, sector area formulas..." },
    { id: 4, title: "American Revolution", subject: "History 9A", folder: "History 9A", date: "2025-10-28", pages: 8, preview: "Causes, key events, Declaration of Independence, outcomes..." },
    { id: 5, title: "Periodic Table Groups", subject: "Science 8B", folder: "Science 8B", date: "2025-10-25", pages: 5, preview: "Alkali metals, halogens, noble gases, transition metals..." },
    { id: 6, title: "Shakespeare Sonnets", subject: "English 9A", folder: "English 9A", date: "2025-10-20", pages: 3, preview: "Sonnet structure, iambic pentameter, themes of love and time..." },
    { id: 7, title: "Linear Equations", subject: "Math 7A", folder: "Math 7A", date: "2025-10-15", pages: 4, preview: "Slope-intercept form, point-slope form, graphing lines..." }
  ],

  folders: [
    { id: "all", name: "All Notes", count: 7, icon: "folder" },
    { id: "math-7a", name: "Math 7A", count: 3, icon: "folder", color: "#1e40af" },
    { id: "science-8b", name: "Science 8B", count: 2, icon: "folder", color: "#166534" },
    { id: "history-9a", name: "History 9A", count: 1, icon: "folder", color: "#92400e" },
    { id: "english-9a", name: "English 9A", count: 1, icon: "folder", color: "#9d174d" }
  ],

  calendarEvents: [
    { id: 1, date: "2026-02-25", title: "Geometry Quiz", subject: "Math 7A", type: "exam", time: "10:00 AM" },
    { id: 2, date: "2026-02-27", title: "Science Lab Report Due", subject: "Science 8B", type: "deadline", time: "11:59 PM" },
    { id: 3, date: "2026-03-01", title: "History Essay Draft", subject: "History 9A", type: "deadline", time: "3:00 PM" },
    { id: 4, date: "2026-03-03", title: "Algebra Test", subject: "Math 7A", type: "exam", time: "9:00 AM" },
    { id: 5, date: "2026-03-05", title: "Study Group - Biology", subject: "Science 8B", type: "study", time: "4:00 PM" },
    { id: 6, date: "2026-03-10", title: "English Presentation", subject: "English 9A", type: "exam", time: "1:00 PM" },
    { id: 7, date: "2026-03-12", title: "Cell Biology Quiz", subject: "Science 8B", type: "exam", time: "11:00 AM" },
    { id: 8, date: "2026-03-15", title: "Math Chapter Review", subject: "Math 7A", type: "study", time: "2:00 PM" },
    { id: 9, date: "2026-02-26", title: "Review Flashcards", subject: "Math 7A", type: "study", time: "5:00 PM" },
    { id: 10, date: "2026-02-28", title: "History Reading Ch. 8", subject: "History 9A", type: "study", time: "7:00 PM" }
  ],

  profileStats: {
    quizzesPerWeek: [5, 8, 3, 7, 6, 4, 9, 5],
    weekLabels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    accuracyTrend: [72, 68, 75, 78, 80, 77, 85, 82],
    accuracyLabels: ["Oct 1", "Oct 8", "Oct 15", "Oct 22", "Nov 1", "Nov 8", "Nov 15", "Nov 22"],
    timeBySubject: {
      labels: ["Math 7A", "Science 8B", "History 9A", "English 9A"],
      data: [45, 30, 15, 10],
      colors: ["#1e40af", "#166534", "#92400e", "#9d174d"]
    },
    xpPerDay: [150, 200, 80, 0, 180, 220, 160],
    dayLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    studyHeatmap: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(2025, 10, i + 1).toISOString().split('T')[0],
      minutes: Math.random() > 0.3 ? Math.floor(Math.random() * 60) + 5 : 0
    }))
  },

  subscriptionTiers: [
    {
      id: "free", name: "Free", monthlyPrice: 0, yearlyPrice: 0, current: true,
      tagline: "Get started for free",
      features: [
        { text: "5 note scans per month", included: true },
        { text: "Placement quizzes", included: true },
        { text: "Basic quizzes by topic", included: true },
        { text: "Study streaks", included: true },
        { text: "Basic calendar reminders", included: true },
        { text: "Limited analytics", included: true },
        { text: "Ads supported", included: true },
        { text: "3 retries per quiz", included: true },
        { text: "Adaptive quizzes", included: false },
        { text: "AI explanations", included: false },
        { text: "Offline mode", included: false },
        { text: "Advanced analytics", included: false }
      ]
    },
    {
      id: "mid-tier", name: "Mid-Tier", monthlyPrice: 4.99, yearlyPrice: 49.99, current: false,
      tagline: "Extra perks on learning",
      features: [
        { text: "15 note scans per month", included: true },
        { text: "Placement quizzes", included: true },
        { text: "Basic quizzes by topic", included: true },
        { text: "Study streaks", included: true },
        { text: "Full calendar & reminders", included: true },
        { text: "Detailed analytics", included: true },
        { text: "No ads", included: true },
        { text: "Extra retries (10 per quiz)", included: true },
        { text: "Adaptive quizzes", included: true },
        { text: "AI explanations", included: false },
        { text: "Offline mode", included: false },
        { text: "Advanced analytics", included: false }
      ]
    },
    {
      id: "premium", name: "Premium", monthlyPrice: 11.99, yearlyPrice: 111.99, current: false, popular: true,
      tagline: "All Inclusive — the full experience",
      features: [
        { text: "Unlimited note scanning", included: true },
        { text: "All quiz types", included: true },
        { text: "Adaptive quizzes", included: true },
        { text: "Study streaks + streak shields", included: true },
        { text: "Full calendar & smart reminders", included: true },
        { text: "Advanced analytics", included: true },
        { text: "No ads", included: true },
        { text: "Unlimited retries", included: true },
        { text: "AI explanations", included: true },
        { text: "Custom study plans", included: true },
        { text: "Offline mode", included: true },
        { text: "Early access to features", included: true }
      ]
    }
  ]
};
