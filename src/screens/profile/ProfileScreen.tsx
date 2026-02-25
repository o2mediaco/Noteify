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
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, getCountFromServer } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/common/Avatar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import Button from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [notesCount, setNotesCount] = useState(0);
  const [quizzesCount, setQuizzesCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        const notesQuery = query(
          collection(db, 'notes'),
          where('userId', '==', user.uid)
        );
        const notesSnapshot = await getCountFromServer(notesQuery);
        setNotesCount(notesSnapshot.data().count);

        // Fetch quiz results count
        const resultsQuery = query(
          collection(db, 'quizResults'),
          where('userId', '==', user.uid)
        );
        const resultsSnapshot = await getCountFromServer(resultsQuery);
        setQuizzesCount(resultsSnapshot.data().count);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [user]);

  const levelProgress = ((user?.totalPoints || 0) % 1000) / 10; // Progress to next level
  const pointsToNextLevel = 1000 - ((user?.totalPoints || 0) % 1000);

  const formatStudyTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity style={styles.settingsButton} onPress={() => Alert.alert('Settings', 'Settings coming soon!')}>
            <Ionicons name="settings-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <Card variant="elevated" style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <Avatar
              name={user?.displayName || 'User'}
              imageUrl={user?.photoURL}
              size="xl"
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.displayName || 'Student'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <Badge
                label={user?.subscription === 'premium' ? 'Premium' : 'Free'}
                variant={user?.subscription === 'premium' ? 'primary' : 'secondary'}
                size="sm"
              />
            </View>
          </View>

          {/* Level Progress */}
          <View style={styles.levelSection}>
            <View style={styles.levelHeader}>
              <View style={styles.levelBadge}>
                <Ionicons name="shield" size={20} color={colors.gold} />
                <Text style={styles.levelText}>Level {user?.level || 1}</Text>
              </View>
              <Text style={styles.levelPoints}>{pointsToNextLevel} pts to next level</Text>
            </View>
            <ProgressBar progress={levelProgress} color={colors.gold} height={8} />
          </View>

          {/* Quick Stats */}
          <View style={styles.quickStats}>
            <View style={styles.quickStatItem}>
              <Ionicons name="flame" size={24} color={colors.warning} />
              <Text style={styles.quickStatValue}>{user?.currentStreak || 0}</Text>
              <Text style={styles.quickStatLabel}>Day Streak</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStatItem}>
              <Ionicons name="diamond" size={24} color={colors.gems} />
              <Text style={styles.quickStatValue}>{user?.gems || 0}</Text>
              <Text style={styles.quickStatLabel}>Gems</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStatItem}>
              <Ionicons name="star" size={24} color={colors.gold} />
              <Text style={styles.quickStatValue}>{(user?.totalPoints || 0).toLocaleString()}</Text>
              <Text style={styles.quickStatLabel}>Total Points</Text>
            </View>
          </View>
        </Card>

        {/* Statistics */}
        <Text style={styles.sectionTitle}>Statistics</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="document-text"
            iconColor={colors.primary}
            value={notesCount.toString()}
            label="Notes Scanned"
          />
          <StatCard
            icon="help-circle"
            iconColor={colors.secondary}
            value={quizzesCount.toString()}
            label="Quizzes Taken"
          />
          <StatCard
            icon="time"
            iconColor={colors.accent}
            value={formatStudyTime(0)}
            label="Study Time"
          />
          <StatCard
            icon="checkmark-circle"
            iconColor={colors.success}
            value="--"
            label="Avg Accuracy"
          />
        </View>

        {/* Achievements */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <TouchableOpacity onPress={() => Alert.alert('Coming Soon', 'All achievements coming soon!')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        <Card variant="outlined" style={styles.emptyAchievements}>
          <View style={styles.emptyAchievementsContent}>
            <Ionicons name="trophy-outline" size={40} color={colors.textLight} />
            <Text style={styles.emptyAchievementsTitle}>No achievements yet</Text>
            <Text style={styles.emptyAchievementsSubtitle}>
              Achievements unlock as you scan notes, take quizzes, and study
            </Text>
          </View>
        </Card>

        {/* Premium CTA (if not premium) */}
        {user?.subscription !== 'premium' && (
          <Card variant="elevated" style={styles.premiumCard}>
            <View style={styles.premiumContent}>
              <View style={styles.premiumIcon}>
                <Ionicons name="diamond" size={32} color={colors.gems} />
              </View>
              <View style={styles.premiumText}>
                <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
                <Text style={styles.premiumSubtitle}>
                  Unlock unlimited quizzes, advanced analytics, and more
                </Text>
              </View>
            </View>
            <Button
              title="Learn More"
              onPress={() => Alert.alert('Premium', 'Premium subscription with unlimited quizzes, advanced analytics, and more is coming soon!')}
              variant="primary"
              size="md"
            />
          </Card>
        )}

        {/* Menu Options */}
        <View style={styles.menuSection}>
          <MenuItem
            icon="notifications-outline"
            label="Notifications"
            onPress={() => Alert.alert('Notifications', 'Notification settings coming soon!')}
          />
          <MenuItem
            icon="color-palette-outline"
            label="Appearance"
            onPress={() => Alert.alert('Appearance', 'Theme customization coming soon!')}
          />
          <MenuItem
            icon="shield-checkmark-outline"
            label="Privacy & Security"
            onPress={() => Alert.alert('Privacy & Security', 'Privacy settings coming soon!')}
          />
          <MenuItem
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => Alert.alert('Help & Support', 'Need help? Contact us at support@noteify.app')}
          />
          <MenuItem
            icon="information-circle-outline"
            label="About"
            onPress={() => Alert.alert('About Noteify', 'Noteify v1.0.0\n\nA smart study companion that helps you scan, learn, and ace your exams.')}
          />
        </View>

        {/* Sign Out */}
        <Button
          title="Sign Out"
          onPress={signOut}
          variant="ghost"
          fullWidth
          leftIcon={<Ionicons name="log-out-outline" size={20} color={colors.error} />}
          style={styles.signOutButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  icon,
  iconColor,
  value,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  value: string;
  label: string;
}) {
  return (
    <Card variant="outlined" style={styles.statCard}>
      <Ionicons name={icon} size={24} color={iconColor} />
      <Text style={styles.statCardValue}>{value}</Text>
      <Text style={styles.statCardLabel}>{label}</Text>
    </Card>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon} size={22} color={colors.textSecondary} />
      <Text style={styles.menuItemLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
    </TouchableOpacity>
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
  title: {
    ...typography.h2,
    color: colors.text,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileCard: {
    marginBottom: spacing.xl,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  profileInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  profileName: {
    ...typography.h3,
    color: colors.text,
  },
  profileEmail: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  levelSection: {
    marginBottom: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  levelText: {
    ...typography.body,
    color: colors.gold,
    fontWeight: '700',
  },
  levelPoints: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  quickStats: {
    flexDirection: 'row',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  quickStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  quickStatValue: {
    ...typography.h4,
    color: colors.text,
    marginTop: spacing.xs,
  },
  quickStatLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  quickStatDivider: {
    width: 1,
    backgroundColor: colors.borderDark,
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
  seeAllText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    width: '47%',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  statCardValue: {
    ...typography.h4,
    color: colors.text,
    marginTop: spacing.xs,
  },
  statCardLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptyAchievements: {
    marginBottom: spacing.xl,
  },
  emptyAchievementsContent: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  emptyAchievementsTitle: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  emptyAchievementsSubtitle: {
    ...typography.caption,
    color: colors.textLight,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  premiumCard: {
    marginBottom: spacing.xl,
    backgroundColor: 'rgba(168, 85, 247, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.15)',
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  premiumIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(168, 85, 247, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  premiumText: {
    flex: 1,
  },
  premiumTitle: {
    ...typography.h5,
    color: colors.text,
  },
  premiumSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  menuSection: {
    backgroundColor: colors.surface,
    borderRadius: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuItemLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    marginLeft: spacing.md,
  },
  signOutButton: {
    marginTop: spacing.md,
  },
});
