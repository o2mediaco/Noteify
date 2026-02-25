import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ProgressBar from '../../components/common/ProgressBar';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { getStudyPlans } from '../../services/studyPlan';
import { getWeeklyActivity } from '../../services/activityLog';
import { isDueForReview } from '../../services/spacedRepetition';

interface PlanData {
  id: string;
  subject: string;
  nextReviewDate: Date;
  masteryLevel: number;
  notesCount: number;
  dueToday: boolean;
}

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function StudyScreen() {
  const { user } = useAuth();

  const [studyPlans, setStudyPlans] = useState<PlanData[]>([]);
  const [weeklyActivity, setWeeklyActivity] = useState<boolean[]>([false, false, false, false, false, false, false]);
  const [studyDaysCount, setStudyDaysCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const fetchData = async () => {
      try {
        // Fetch study plans
        const plans = await getStudyPlans(user.uid);
        const planData: PlanData[] = plans.map(plan => ({
          id: plan.id,
          subject: plan.subject,
          nextReviewDate: plan.nextReviewDate instanceof Date ? plan.nextReviewDate : new Date(plan.nextReviewDate),
          masteryLevel: plan.masteryLevel || 0,
          notesCount: plan.noteIds?.length || 0,
          dueToday: isDueForReview(plan.nextReviewDate instanceof Date ? plan.nextReviewDate : new Date(plan.nextReviewDate)),
        }));
        setStudyPlans(planData);

        // Fetch weekly activity
        const activity = await getWeeklyActivity(user.uid);
        const activityBools = activity.map(a => a.minutesStudied > 0 || a.quizzesTaken > 0 || a.notesScanned > 0);
        setWeeklyActivity(activityBools);
        setStudyDaysCount(activityBools.filter(Boolean).length);
      } catch (error) {
        console.error('Error fetching study data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Study Plan</Text>
          <TouchableOpacity
            style={styles.calendarButton}
            onPress={() => Alert.alert('Coming Soon', 'Calendar integration is coming soon!')}
          >
            <Ionicons name="calendar-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Weekly Activity */}
        <Card variant="elevated" style={styles.weeklyCard}>
          <Text style={styles.weeklyTitle}>This Week</Text>
          <View style={styles.weeklyDays}>
            {weekDays.map((day, index) => (
              <View key={day} style={styles.dayItem}>
                <View style={[
                  styles.dayDot,
                  weeklyActivity[index] && styles.dayDotActive,
                  index === new Date().getDay() - 1 && styles.dayDotToday,
                ]}>
                  {weeklyActivity[index] && (
                    <Ionicons name="checkmark" size={12} color={colors.textOnPrimary} />
                  )}
                </View>
                <Text style={[
                  styles.dayText,
                  index === new Date().getDay() - 1 && styles.dayTextToday,
                ]}>{day}</Text>
              </View>
            ))}
          </View>
          <View style={styles.weeklyStats}>
            <Text style={styles.weeklyStatText}>
              <Text style={styles.weeklyStatValue}>{studyDaysCount}</Text> study days this week
            </Text>
          </View>
        </Card>

        {/* Spaced Repetition Info */}
        <Card variant="filled" style={styles.infoCard}>
          <View style={styles.infoContent}>
            <Ionicons name="bulb" size={24} color={colors.warning} />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Spaced Repetition</Text>
              <Text style={styles.infoSubtitle}>
                Review material at optimal intervals for better retention
              </Text>
            </View>
          </View>
        </Card>

        {/* Study Plans */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Study Plans</Text>
          <TouchableOpacity
            onPress={() => Alert.alert('Auto-Generated', 'Study plans are automatically created when you scan notes.')}
          >
            <Text style={styles.addText}>+ New Plan</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.plansList}>
          {studyPlans.length > 0 ? (
            studyPlans.map(plan => (
              <StudyPlanCard key={plan.id} plan={plan} />
            ))
          ) : (
            <Card variant="outlined" style={styles.emptyStateCard}>
              <View style={styles.emptyStateContent}>
                <Ionicons name="book-outline" size={40} color={colors.textSecondary} />
                <Text style={styles.emptyStateText}>
                  No study plans yet — they'll be created when you scan notes
                </Text>
              </View>
            </Card>
          )}
        </View>

        {/* Upcoming Tests */}
        <Text style={styles.sectionTitle}>Upcoming Tests</Text>
        <View style={styles.testsList}>
          <Card variant="outlined" style={styles.emptyStateCard}>
            <View style={styles.emptyStateContent}>
              <Ionicons name="calendar-outline" size={40} color={colors.textSecondary} />
              <Text style={styles.emptyStateText}>No upcoming tests</Text>
              <Text style={styles.emptyStateCaption}>
                Add tests to schedule your study sessions
              </Text>
            </View>
          </Card>
        </View>

        {/* Add Test Button */}
        <Button
          title="Add Test to Calendar"
          onPress={() => Alert.alert('Coming Soon', 'Test calendar integration is coming soon!')}
          variant="outline"
          fullWidth
          leftIcon={<Ionicons name="add" size={20} color={colors.primary} />}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function StudyPlanCard({ plan }: { plan: PlanData }) {
  const getMasteryColor = () => {
    if (plan.masteryLevel >= 80) return colors.success;
    if (plan.masteryLevel >= 50) return colors.warning;
    return colors.error;
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const diffDays = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Card variant="outlined" onPress={() => Alert.alert(plan.subject, `${plan.notesCount} notes\nMastery: ${plan.masteryLevel}%\n\nStudy session coming soon!`)} style={styles.planCard}>
      <View style={styles.planCardHeader}>
        <View style={styles.planCardInfo}>
          <Text style={styles.planCardTitle}>{plan.subject}</Text>
          <Text style={styles.planCardSubtitle}>{plan.notesCount} notes</Text>
        </View>
        {plan.dueToday && (
          <Badge label="Due Today" variant="warning" size="sm" />
        )}
      </View>
      <View style={styles.planCardProgress}>
        <View style={styles.planProgressHeader}>
          <Text style={styles.planProgressLabel}>Mastery Level</Text>
          <Text style={[styles.planProgressValue, { color: getMasteryColor() }]}>
            {plan.masteryLevel}%
          </Text>
        </View>
        <ProgressBar
          progress={plan.masteryLevel}
          color={getMasteryColor()}
          height={8}
        />
      </View>
      <View style={styles.planCardFooter}>
        <View style={styles.planNextReview}>
          <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.planNextReviewText}>
            Next review: {formatDate(plan.nextReviewDate)}
          </Text>
        </View>
        {plan.dueToday && (
          <Button
            title="Study Now"
            onPress={() => Alert.alert('Coming Soon', `Start studying ${plan.subject} - coming soon!`)}
            variant="primary"
            size="sm"
          />
        )}
      </View>
    </Card>
  );
}

function TestCard({ test }: { test: { id: string; title: string; date: Date; subject: string; daysUntil: number } }) {
  const getUrgencyColor = () => {
    if (test.daysUntil <= 3) return colors.error;
    if (test.daysUntil <= 7) return colors.warning;
    return colors.textSecondary;
  };

  return (
    <Card variant="outlined" onPress={() => Alert.alert(test.title, `${test.subject}\n${test.daysUntil} days until test\n\nTest preparation coming soon!`)} style={styles.testCard}>
      <View style={styles.testCardContent}>
        <View style={styles.testCardIcon}>
          <Ionicons name="calendar" size={24} color={colors.primary} />
        </View>
        <View style={styles.testCardInfo}>
          <Text style={styles.testCardTitle}>{test.title}</Text>
          <Text style={styles.testCardSubject}>{test.subject}</Text>
        </View>
        <View style={styles.testCardDays}>
          <Text style={[styles.testCardDaysValue, { color: getUrgencyColor() }]}>
            {test.daysUntil}
          </Text>
          <Text style={styles.testCardDaysLabel}>days</Text>
        </View>
      </View>
    </Card>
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  weeklyCard: {
    marginBottom: spacing.lg,
  },
  weeklyTitle: {
    ...typography.h5,
    color: colors.text,
    marginBottom: spacing.md,
  },
  weeklyDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  dayItem: {
    alignItems: 'center',
  },
  dayDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceLight,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  dayDotActive: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  dayDotToday: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  dayText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dayTextToday: {
    color: colors.primary,
    fontWeight: '600',
  },
  weeklyStats: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  weeklyStatText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  weeklyStatValue: {
    color: colors.secondary,
    fontWeight: '700',
  },
  infoCard: {
    marginBottom: spacing.xl,
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: spacing.md,
    flex: 1,
  },
  infoTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  infoSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  addText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  plansList: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  planCard: {
    padding: spacing.md,
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  planCardInfo: {
    flex: 1,
  },
  planCardTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  planCardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  planCardProgress: {
    marginBottom: spacing.sm,
  },
  planProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  planProgressLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  planProgressValue: {
    ...typography.body,
    fontWeight: '700',
  },
  planCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  planNextReview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  planNextReviewText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyStateCard: {
    padding: spacing.xl,
  },
  emptyStateContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  emptyStateCaption: {
    ...typography.caption,
    color: colors.textLight,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  testsList: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  testCard: {
    padding: spacing.md,
  },
  testCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(124, 92, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  testCardInfo: {
    flex: 1,
  },
  testCardTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  testCardSubject: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  testCardDays: {
    alignItems: 'center',
  },
  testCardDaysValue: {
    ...typography.h3,
    fontWeight: '700',
  },
  testCardDaysLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
