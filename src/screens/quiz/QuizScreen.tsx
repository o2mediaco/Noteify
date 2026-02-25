import React, { useState, useEffect, useMemo } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import { QuizStackParamList } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ProgressBar from '../../components/common/ProgressBar';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

interface QuizData {
  id: string;
  title: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionCount: number;
  estimatedTime: number;
  isPrebuilt: boolean;
  noteId?: string;
}

type QuizNav = NativeStackNavigationProp<QuizStackParamList, 'QuizList'>;

export default function QuizScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<QuizNav>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quizzes, setQuizzes] = useState<QuizData[]>([]);
  const [quizStats, setQuizStats] = useState({ completed: 0, avgScore: '--', perfect: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch user's quizzes
        const quizzesQ = query(
          collection(db, 'quizzes'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const quizzesSnap = await getDocs(quizzesQ);
        const fetchedQuizzes: QuizData[] = quizzesSnap.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data.title,
            subject: data.subject,
            difficulty: data.difficulty || 'medium',
            questionCount: data.questions?.length || 0,
            estimatedTime: data.estimatedTime || 5,
            isPrebuilt: data.isPrebuilt || false,
            noteId: data.noteId,
          };
        });
        setQuizzes(fetchedQuizzes);

        // Fetch quiz results for stats
        const resultsQ = query(
          collection(db, 'quizResults'),
          where('userId', '==', user.uid)
        );
        const resultsSnap = await getDocs(resultsQ);

        if (!resultsSnap.empty) {
          const results = resultsSnap.docs.map(d => d.data());
          const completed = results.length;
          const totalAccuracy = results.reduce((sum, r) => sum + (r.accuracy || 0), 0);
          const avgScore = Math.round(totalAccuracy / completed);
          const perfect = results.filter(r => (r.accuracy || 0) >= 100).length;
          setQuizStats({ completed, avgScore: `${avgScore}%`, perfect });
        }
      } catch (error) {
        console.error('Error fetching quizzes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const categories = useMemo(() => {
    const subjects = new Set(quizzes.map(q => q.subject));
    return ['All', ...Array.from(subjects), 'My Quizzes'];
  }, [quizzes]);

  const filteredQuizzes = quizzes.filter(quiz => {
    if (selectedCategory === 'All') return true;
    if (selectedCategory === 'My Quizzes') return !quiz.isPrebuilt;
    return quiz.subject === selectedCategory;
  });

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
          <Text style={styles.title}>Quizzes</Text>
          <TouchableOpacity
            style={styles.historyButton}
            onPress={() => Alert.alert('Coming Soon', 'Quiz history coming soon!')}
          >
            <Ionicons name="time-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Placement Test CTA */}
        <Card variant="elevated" style={styles.placementCta}>
          <View style={styles.placementCtaContent}>
            <View style={styles.placementCtaIcon}>
              <Ionicons name="school" size={32} color={colors.secondary} />
            </View>
            <View style={styles.placementCtaText}>
              <Text style={styles.placementCtaTitle}>Take a Placement Quiz</Text>
              <Text style={styles.placementCtaSubtitle}>
                Find the perfect difficulty level for you
              </Text>
            </View>
          </View>
          <Button
            title="Start Assessment"
            onPress={() => Alert.alert('Coming Soon', 'Placement assessment will help find the perfect difficulty level for you.')}
            variant="secondary"
            size="md"
          />
        </Card>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{quizStats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{quizStats.avgScore}</Text>
            <Text style={styles.statLabel}>Avg Score</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{quizStats.perfect}</Text>
            <Text style={styles.statLabel}>Perfect</Text>
          </View>
        </View>

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {categories.map(category => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                selectedCategory === category && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextActive,
              ]}>{category}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Quiz List */}
        <Text style={styles.sectionTitle}>Available Quizzes</Text>
        <View style={styles.quizList}>
          {filteredQuizzes.map(quiz => (
            <QuizCard key={quiz.id} quiz={quiz} onPlay={() => navigation.navigate('TakeQuiz', { quizId: quiz.id })} />
          ))}
        </View>

        {filteredQuizzes.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={colors.textLight} />
            <Text style={styles.emptyTitle}>No quizzes yet</Text>
            <Text style={styles.emptySubtitle}>
              Scan notes to auto-generate quizzes
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function QuizCard({ quiz, onPlay }: { quiz: QuizData; onPlay: () => void }) {
  const getDifficultyColor = () => {
    switch (quiz.difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'info';
    }
  };

  const getDifficultyIcon = () => {
    switch (quiz.difficulty) {
      case 'easy': return 'star-outline';
      case 'medium': return 'star-half';
      case 'hard': return 'star';
      default: return 'star-outline';
    }
  };

  return (
    <Card variant="outlined" onPress={onPlay} style={styles.quizCard}>
      <View style={styles.quizCardHeader}>
        <View style={styles.quizCardInfo}>
          <Text style={styles.quizCardTitle}>{quiz.title}</Text>
          <View style={styles.quizCardMeta}>
            <View style={styles.quizMetaItem}>
              <Ionicons name="document-text-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.quizMetaText}>{quiz.questionCount} questions</Text>
            </View>
            <View style={styles.quizMetaItem}>
              <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.quizMetaText}>{quiz.estimatedTime} min</Text>
            </View>
          </View>
        </View>
        <Badge
          label={quiz.difficulty}
          variant={getDifficultyColor()}
          size="sm"
          icon={<Ionicons name={getDifficultyIcon()} size={12} color="white" />}
        />
      </View>
      <View style={styles.quizCardFooter}>
        <View style={styles.quizSubjectBadge}>
          <Text style={styles.quizSubjectText}>{quiz.subject}</Text>
        </View>
        <View style={styles.quizCardActions}>
          {quiz.noteId && (
            <View style={styles.customBadge}>
              <Ionicons name="sparkles" size={12} color={colors.gems} />
              <Text style={styles.customText}>From Notes</Text>
            </View>
          )}
          <TouchableOpacity style={styles.playButton} onPress={onPlay}>
            <Ionicons name="play" size={16} color={colors.textOnPrimary} />
          </TouchableOpacity>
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
  historyButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  placementCta: {
    marginBottom: spacing.xl,
    backgroundColor: 'rgba(34, 211, 238, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.25)',
  },
  placementCtaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  placementCtaIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(34, 211, 238, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  placementCtaText: {
    flex: 1,
  },
  placementCtaTitle: {
    ...typography.h4,
    color: colors.text,
  },
  placementCtaSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: spacing.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h3,
    color: colors.text,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.borderDark,
  },
  categoriesContainer: {
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  categoryChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: colors.textOnPrimary,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  quizList: {
    gap: spacing.md,
  },
  quizCard: {
    padding: spacing.md,
  },
  quizCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  quizCardInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  quizCardTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  quizCardMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quizMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  quizMetaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  quizCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quizSubjectBadge: {
    backgroundColor: 'rgba(124, 92, 252, 0.15)',
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: spacing.xs,
  },
  quizSubjectText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  quizCardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  completedText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  customBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
    backgroundColor: 'rgba(168, 85, 247, 0.12)',
    paddingVertical: 2,
    paddingHorizontal: spacing.xs,
    borderRadius: spacing.xs,
  },
  customText: {
    ...typography.caption,
    color: colors.gems,
    fontWeight: '500',
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyTitle: {
    ...typography.h4,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
