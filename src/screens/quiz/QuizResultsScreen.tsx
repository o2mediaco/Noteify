import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import { QuizStackParamList } from '../../types';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import { logActivity } from '../../services/activityLog';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

type QuizResultsScreenProps = {
  navigation: NativeStackNavigationProp<QuizStackParamList, 'QuizResults'>;
  route: RouteProp<QuizStackParamList, 'QuizResults'>;
};

interface ResultData {
  quizTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  timeSpent: number;
  pointsEarned: number;
  answers: Array<{
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
    timeSpent: number;
  }>;
}

export default function QuizResultsScreen({ navigation, route }: QuizResultsScreenProps) {
  const { resultId } = route.params;
  const { user, updateUser } = useAuth();

  const [result, setResult] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const resultDoc = await getDoc(doc(db, 'quizResults', resultId));
        if (resultDoc.exists()) {
          const data = resultDoc.data();
          setResult({
            quizTitle: data.quizTitle,
            score: data.score,
            totalQuestions: data.totalQuestions,
            correctAnswers: data.correctAnswers,
            accuracy: data.accuracy,
            timeSpent: data.timeSpent,
            pointsEarned: data.pointsEarned,
            answers: data.answers || [],
          });

          // Award points and gems
          if (user) {
            try {
              const pointsEarned = data.pointsEarned || 0;
              const gemsEarned = 5; // 5 gems per quiz completed
              await updateUser({
                totalPoints: (user.totalPoints || 0) + pointsEarned,
                gems: (user.gems || 0) + gemsEarned,
                level: Math.floor(((user.totalPoints || 0) + pointsEarned) / 1000) + 1,
              });

              // Log activity
              await logActivity(user.uid, {
                quizzesTaken: 1,
                pointsEarned,
                minutesStudied: Math.round(data.timeSpent / 60),
              });
            } catch (err) {
              console.error('Error updating user stats:', err);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching result:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [resultId]);

  if (loading || !result) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading results...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const getScoreColor = () => {
    if (result.accuracy >= 80) return colors.success;
    if (result.accuracy >= 60) return colors.warning;
    return colors.error;
  };

  const getScoreMessage = () => {
    if (result.accuracy >= 90) return 'Excellent work!';
    if (result.accuracy >= 80) return 'Great job!';
    if (result.accuracy >= 60) return 'Good effort!';
    if (result.accuracy >= 40) return 'Keep practicing!';
    return 'Review the material and try again.';
  };

  const getScoreEmoji = () => {
    if (result.accuracy >= 90) return 'trophy';
    if (result.accuracy >= 80) return 'star';
    if (result.accuracy >= 60) return 'thumbs-up';
    return 'bulb';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Score Circle */}
        <View style={styles.scoreSection}>
          <View style={[styles.scoreCircle, { borderColor: getScoreColor() }]}>
            <Ionicons name={getScoreEmoji() as any} size={32} color={getScoreColor()} />
            <Text style={[styles.scorePercentage, { color: getScoreColor() }]}>
              {result.accuracy}%
            </Text>
          </View>
          <Text style={styles.scoreMessage}>{getScoreMessage()}</Text>
          <Text style={styles.quizTitle}>{result.quizTitle}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <Card variant="outlined" style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <Text style={styles.statValue}>{result.correctAnswers}/{result.totalQuestions}</Text>
            <Text style={styles.statLabel}>Correct</Text>
          </Card>
          <Card variant="outlined" style={styles.statCard}>
            <Ionicons name="time" size={24} color={colors.secondary} />
            <Text style={styles.statValue}>{formatTime(result.timeSpent)}</Text>
            <Text style={styles.statLabel}>Time</Text>
          </Card>
          <Card variant="outlined" style={styles.statCard}>
            <Ionicons name="star" size={24} color={colors.gold} />
            <Text style={styles.statValue}>+{result.pointsEarned}</Text>
            <Text style={styles.statLabel}>Points</Text>
          </Card>
          <Card variant="outlined" style={styles.statCard}>
            <Ionicons name="diamond" size={24} color={colors.gems} />
            <Text style={styles.statValue}>+5</Text>
            <Text style={styles.statLabel}>Gems</Text>
          </Card>
        </View>

        {/* Score Breakdown */}
        <Text style={styles.sectionTitle}>Score Breakdown</Text>
        <Card variant="outlined" style={styles.breakdownCard}>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Accuracy</Text>
            <ProgressBar progress={result.accuracy} color={getScoreColor()} height={8} style={styles.breakdownBar} />
          </View>
          <View style={styles.breakdownStats}>
            <View style={styles.breakdownStat}>
              <View style={[styles.breakdownDot, { backgroundColor: colors.success }]} />
              <Text style={styles.breakdownStatText}>Correct: {result.correctAnswers}</Text>
            </View>
            <View style={styles.breakdownStat}>
              <View style={[styles.breakdownDot, { backgroundColor: colors.error }]} />
              <Text style={styles.breakdownStatText}>Wrong: {result.totalQuestions - result.correctAnswers}</Text>
            </View>
          </View>
        </Card>

        {/* Answer Review */}
        <Text style={styles.sectionTitle}>Answer Review</Text>
        <View style={styles.answersGrid}>
          {result.answers.map((answer, index) => (
            <View
              key={index}
              style={[
                styles.answerDot,
                { backgroundColor: answer.isCorrect ? colors.success : colors.error },
              ]}
            >
              <Text style={styles.answerDotText}>{index + 1}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Back to Quizzes"
            onPress={() => navigation.popToTop()}
            variant="primary"
            size="lg"
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing['2xl'],
  },
  scoreSection: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  scorePercentage: {
    ...typography.h1,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  scoreMessage: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  quizTitle: {
    ...typography.body,
    color: colors.textSecondary,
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
  statValue: {
    ...typography.h4,
    color: colors.text,
    marginTop: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  breakdownCard: {
    marginBottom: spacing.xl,
    padding: spacing.md,
  },
  breakdownRow: {
    marginBottom: spacing.md,
  },
  breakdownLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  breakdownBar: {
    marginTop: spacing.xs,
  },
  breakdownStats: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  breakdownStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  breakdownDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  breakdownStatText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  answersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  answerDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerDotText: {
    ...typography.bodySmall,
    color: colors.textOnPrimary,
    fontWeight: '700',
  },
  actions: {
    gap: spacing.md,
  },
});
