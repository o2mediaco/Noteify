import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { getTodayActivity } from '../../services/activityLog';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

// Helper to convert a hex color to an rgba string with the given opacity
function hexToRgba(hex: string, opacity: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<any>();

  const [recentNote, setRecentNote] = useState<{id: string; title: string; subject: string} | null>(null);
  const [dailyActivity, setDailyActivity] = useState({minutesStudied: 0, quizzesTaken: 0, notesScanned: 0, pointsEarned: 0});
  const [loadingData, setLoadingData] = useState(true);

  const currentStreak = user?.currentStreak || 0;

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch most recent note
        const notesQ = query(
          collection(db, 'notes'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(1)
        );
        const notesSnap = await getDocs(notesQ);
        if (!notesSnap.empty) {
          const noteData = notesSnap.docs[0].data();
          setRecentNote({ id: notesSnap.docs[0].id, title: noteData.title, subject: noteData.subject });
        }

        // Fetch today's activity
        const activity = await getTodayActivity(user.uid);
        setDailyActivity(activity);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [user]);

  const dailyGoalProgress = Math.min(100, Math.round((dailyActivity.quizzesTaken / 3) * 100));
  const dailyGoalSubtitle = dailyActivity.quizzesTaken === 0
    ? 'Complete your first quiz today'
    : `Complete 3 quizzes today (${dailyActivity.quizzesTaken}/3)`;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.displayName || 'Student'}!</Text>
            <Text style={styles.subGreeting}>Ready to learn something new?</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => Alert.alert('No New Notifications', 'You\'re all caught up!')}
          >
            <Ionicons name="notifications-outline" size={24} color={colors.text} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard
            icon="flame"
            iconColor={colors.warning}
            label="Streak"
            value={`${currentStreak} days`}
          />
          <StatCard
            icon="diamond"
            iconColor={colors.gems}
            label="Gems"
            value={`${user?.gems || 0}`}
          />
          <StatCard
            icon="trophy"
            iconColor={colors.gold}
            label="Level"
            value={`${user?.level || 1}`}
          />
        </View>

        {/* Daily Goal */}
        <Card variant="elevated" style={styles.dailyGoalCard}>
          <View style={styles.dailyGoalHeader}>
            <View>
              <Text style={styles.dailyGoalTitle}>Daily Goal</Text>
              <Text style={styles.dailyGoalSubtitle}>{dailyGoalSubtitle}</Text>
            </View>
            <Badge label={`${dailyGoalProgress}%`} variant="success" />
          </View>
          <ProgressBar
            progress={dailyGoalProgress}
            color={colors.secondary}
            height={10}
          />
        </Card>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <QuickActionCard
            icon="camera"
            label="Scan Notes"
            color={colors.primary}
            onPress={() => navigation.navigate('Notes', { screen: 'ScanNote' })}
          />
          <QuickActionCard
            icon="play-circle"
            label="Start Quiz"
            color={colors.secondary}
            onPress={() => navigation.navigate('Quiz')}
          />
          <QuickActionCard
            icon="book"
            label="Study Plan"
            color={colors.accent}
            onPress={() => navigation.navigate('Study')}
          />
          <QuickActionCard
            icon="calendar"
            label="Calendar"
            color={colors.info}
            onPress={() => Alert.alert('Coming Soon', 'Calendar feature is coming soon!')}
          />
        </View>

        {/* Continue Learning */}
        <Text style={styles.sectionTitle}>Continue Learning</Text>
        {recentNote ? (
          <Card variant="outlined" onPress={() => navigation.navigate('Notes')} style={styles.continueCard}>
            <View style={styles.continueCardContent}>
              <View style={styles.continueIcon}>
                <Ionicons name="document-text" size={24} color={colors.primary} />
              </View>
              <View style={styles.continueInfo}>
                <Text style={styles.continueTitle}>{recentNote.title}</Text>
                <Text style={styles.continueSubtitle}>{recentNote.subject}</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={colors.textLight} />
            </View>
          </Card>
        ) : (
          <Card variant="outlined" onPress={() => navigation.navigate('Notes', { screen: 'ScanNote' })} style={styles.continueCard}>
            <View style={styles.continueCardContent}>
              <View style={styles.continueIcon}>
                <Ionicons name="document-text" size={24} color={colors.textSecondary} />
              </View>
              <View style={styles.continueInfo}>
                <Text style={styles.continueTitle}>No notes yet</Text>
                <Text style={styles.continueSubtitle}>Scan your first note to get started</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={colors.textLight} />
            </View>
          </Card>
        )}

        {/* Daily Challenges */}
        <Text style={styles.sectionTitle}>Daily Challenges</Text>
        <Card variant="filled" style={styles.challengeCard}>
          <View style={styles.challengeHeader}>
            <Ionicons name="star" size={24} color={colors.textSecondary} />
            <View style={styles.challengeInfo}>
              <Text style={styles.challengeTitle}>No Active Challenges</Text>
              <Text style={styles.challengeSubtitle}>Complete quizzes to unlock daily challenges</Text>
            </View>
          </View>
        </Card>

        {/* Leaderboard Preview */}
        <View style={styles.leaderboardHeader}>
          <Text style={styles.sectionTitle}>Leaderboard</Text>
          <TouchableOpacity onPress={() => Alert.alert('Coming Soon', 'Full leaderboard coming soon!')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        <Card variant="outlined" style={styles.leaderboardCard}>
          {(user?.totalPoints || 0) > 0 ? (
            <LeaderboardItem rank="--" name={user?.displayName || 'You'} points={user?.totalPoints || 0} isCurrentUser={true} />
          ) : (
            <View style={styles.leaderboardItem}>
              <View style={[styles.rankBadge, { backgroundColor: hexToRgba(colors.textSecondary, 0.15) }]}>
                <Ionicons name="podium-outline" size={16} color={colors.textSecondary} />
              </View>
              <Text style={[styles.leaderboardName, { color: colors.textSecondary }]}>
                Start earning points to join the leaderboard
              </Text>
            </View>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  icon,
  iconColor,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  label: string;
  value: string;
}) {
  return (
    <Card variant="elevated" style={styles.statCard}>
      <Ionicons name={icon} size={24} color={iconColor} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );
}

function QuickActionCard({
  icon,
  label,
  color,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.quickActionCard} onPress={onPress}>
      <View style={[styles.quickActionIcon, { backgroundColor: hexToRgba(color, 0.15) }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function LeaderboardItem({
  rank,
  name,
  points,
  isCurrentUser,
}: {
  rank: number | string;
  name: string;
  points: number;
  isCurrentUser: boolean;
}) {
  const getRankColor = () => {
    if (typeof rank !== 'number') return colors.textSecondary;
    switch (rank) {
      case 1: return colors.gold;
      case 2: return colors.silver;
      case 3: return colors.bronze;
      default: return colors.textSecondary;
    }
  };

  return (
    <View style={[styles.leaderboardItem, isCurrentUser && styles.leaderboardItemCurrent]}>
      <View style={[styles.rankBadge, { backgroundColor: hexToRgba(getRankColor(), 0.15) }]}>
        <Text style={[styles.rankText, { color: getRankColor() }]}>{rank}</Text>
      </View>
      <Text style={[styles.leaderboardName, isCurrentUser && styles.leaderboardNameCurrent]}>
        {name}
      </Text>
      <Text style={styles.leaderboardPoints}>{points.toLocaleString()} pts</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  greeting: {
    ...typography.h2,
    color: colors.text,
  },
  subGreeting: {
    ...typography.body,
    color: colors.textSecondary,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  statValue: {
    ...typography.h4,
    color: colors.text,
    marginTop: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dailyGoalCard: {
    marginBottom: spacing.xl,
  },
  dailyGoalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  dailyGoalTitle: {
    ...typography.h4,
    color: colors.text,
  },
  dailyGoalSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  quickActionCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: spacing.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  quickActionLabel: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  continueCard: {
    marginBottom: spacing.xl,
  },
  continueCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  continueIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(124, 92, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  continueInfo: {
    flex: 1,
  },
  continueTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  continueSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  continueProgress: {
    marginTop: spacing.xs,
  },
  challengeCard: {
    marginBottom: spacing.xl,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  challengeInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  challengeTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  challengeSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  challengeProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  challengeReward: {
    ...typography.caption,
    color: colors.gems,
    fontWeight: '600',
  },
  leaderboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  seeAllText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  leaderboardCard: {
    padding: 0,
    overflow: 'hidden',
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leaderboardItemCurrent: {
    backgroundColor: 'rgba(124, 92, 252, 0.08)',
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  rankText: {
    ...typography.body,
    fontWeight: '700',
  },
  leaderboardName: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  leaderboardNameCurrent: {
    fontWeight: '600',
    color: colors.primary,
  },
  leaderboardPoints: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
