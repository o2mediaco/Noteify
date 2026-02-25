import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Animated,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, addDoc, collection, Timestamp, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import { QuizStackParamList } from '../../types';
import { QuizQuestion } from '../../types';
import Button from '../../components/common/Button';
import ProgressBar from '../../components/common/ProgressBar';
import Card from '../../components/common/Card';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

type TakeQuizScreenProps = {
  navigation: NativeStackNavigationProp<QuizStackParamList, 'TakeQuiz'>;
  route: RouteProp<QuizStackParamList, 'TakeQuiz'>;
};

interface QuizData {
  title: string;
  subject: string;
  difficulty: string;
  questions: QuizQuestion[];
}

export default function TakeQuizScreen({ navigation, route }: TakeQuizScreenProps) {
  const { quizId } = route.params;
  const { user } = useAuth();

  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [fillAnswer, setFillAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [answers, setAnswers] = useState<Array<{ questionId: string; userAnswer: string; isCorrect: boolean; timeSpent: number }>>([]);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [quizStartTime] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const quizDoc = await getDoc(doc(db, 'quizzes', quizId));
        if (quizDoc.exists()) {
          const data = quizDoc.data();
          setQuiz({
            title: data.title,
            subject: data.subject,
            difficulty: data.difficulty,
            questions: data.questions || [],
          });
        } else {
          Alert.alert('Error', 'Quiz not found.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to load quiz.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  if (loading || !quiz) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading quiz...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;
  const progress = ((currentIndex + (showFeedback ? 1 : 0)) / totalQuestions) * 100;

  const handleSubmitAnswer = () => {
    if (!currentQuestion) return;

    const userAnswer = currentQuestion.type === 'fill_blank' ? fillAnswer.trim() : selectedAnswer || '';
    if (!userAnswer) {
      Alert.alert('Select Answer', 'Please select or enter an answer before submitting.');
      return;
    }

    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    const correct = userAnswer.toLowerCase() === currentQuestion.correctAnswer.toLowerCase();

    setIsCorrect(correct);
    setShowFeedback(true);
    setAnswers(prev => [...prev, {
      questionId: currentQuestion.id,
      userAnswer,
      isCorrect: correct,
      timeSpent,
    }]);
  };

  const handleNext = async () => {
    if (currentIndex < totalQuestions - 1) {
      // Animate transition
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();

      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setFillAnswer('');
      setShowFeedback(false);
      setQuestionStartTime(Date.now());
    } else {
      // Quiz complete — save results
      await saveResults();
    }
  };

  const saveResults = async () => {
    if (!user) return;

    const correctCount = answers.filter(a => a.isCorrect).length;
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    const totalTimeSpent = Math.round((Date.now() - quizStartTime) / 1000);
    const pointsEarned = correctCount * 10;

    try {
      const resultRef = await addDoc(collection(db, 'quizResults'), {
        userId: user.uid,
        quizId,
        quizTitle: quiz.title,
        score: correctCount,
        totalQuestions,
        correctAnswers: correctCount,
        accuracy,
        weakAreas: [],
        answers,
        completedAt: Timestamp.now(),
        timeSpent: totalTimeSpent,
        pointsEarned,
      });

      // Update quiz completion count
      try {
        await updateDoc(doc(db, 'quizzes', quizId), {
          timesCompleted: increment(1),
        });
      } catch {}

      navigation.replace('QuizResults', { resultId: resultRef.id });
    } catch (error) {
      Alert.alert('Error', 'Failed to save quiz results.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => {
            Alert.alert('Quit Quiz?', 'Your progress will be lost.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Quit', style: 'destructive', onPress: () => navigation.goBack() },
            ]);
          }}
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{quiz.title}</Text>
        <Text style={styles.questionCount}>{currentIndex + 1}/{totalQuestions}</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <ProgressBar progress={progress} color={colors.secondary} height={6} />
      </View>

      {/* Question */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Question Type Badge */}
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {currentQuestion.type === 'multiple_choice' ? 'Multiple Choice' :
               currentQuestion.type === 'true_false' ? 'True / False' : 'Fill in the Blank'}
            </Text>
          </View>

          {/* Question Text */}
          <Text style={styles.questionText}>{currentQuestion.question}</Text>

          {/* Answer Options */}
          {currentQuestion.type === 'fill_blank' ? (
            <View style={styles.fillContainer}>
              <TextInput
                style={styles.fillInput}
                placeholder="Type your answer..."
                placeholderTextColor={colors.textLight}
                value={fillAnswer}
                onChangeText={setFillAnswer}
                editable={!showFeedback}
              />
            </View>
          ) : (
            <View style={styles.optionsContainer}>
              {(currentQuestion.options || []).map((option, index) => {
                const isSelected = selectedAnswer === option;
                const isCorrectOption = showFeedback && option.toLowerCase() === currentQuestion.correctAnswer.toLowerCase();
                const isWrongSelection = showFeedback && isSelected && !isCorrectOption;

                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      isSelected && !showFeedback && styles.optionSelected,
                      isCorrectOption && styles.optionCorrect,
                      isWrongSelection && styles.optionWrong,
                    ]}
                    onPress={() => !showFeedback && setSelectedAnswer(option)}
                    disabled={showFeedback}
                  >
                    <View style={[
                      styles.optionLetter,
                      isSelected && !showFeedback && styles.optionLetterSelected,
                      isCorrectOption && styles.optionLetterCorrect,
                      isWrongSelection && styles.optionLetterWrong,
                    ]}>
                      <Text style={[
                        styles.optionLetterText,
                        (isSelected || isCorrectOption || isWrongSelection) && styles.optionLetterTextActive,
                      ]}>
                        {String.fromCharCode(65 + index)}
                      </Text>
                    </View>
                    <Text style={[
                      styles.optionText,
                      isCorrectOption && styles.optionTextCorrect,
                      isWrongSelection && styles.optionTextWrong,
                    ]}>{option}</Text>
                    {isCorrectOption && (
                      <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                    )}
                    {isWrongSelection && (
                      <Ionicons name="close-circle" size={22} color={colors.error} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Feedback */}
          {showFeedback && (
            <Card variant="filled" style={{...styles.feedbackCard, ...(isCorrect ? styles.feedbackCorrect : styles.feedbackWrong)}}>
              <View style={styles.feedbackHeader}>
                <Ionicons
                  name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={24}
                  color={isCorrect ? colors.success : colors.error}
                />
                <Text style={[styles.feedbackTitle, { color: isCorrect ? colors.success : colors.error }]}>
                  {isCorrect ? 'Correct!' : 'Incorrect'}
                </Text>
              </View>
              {currentQuestion.explanation && (
                <Text style={styles.feedbackExplanation}>{currentQuestion.explanation}</Text>
              )}
              {!isCorrect && (
                <Text style={styles.correctAnswerText}>
                  Correct answer: {currentQuestion.correctAnswer}
                </Text>
              )}
            </Card>
          )}
        </Animated.View>
      </ScrollView>

      {/* Action Button */}
      <View style={styles.actionBar}>
        {!showFeedback ? (
          <Button
            title="Submit Answer"
            onPress={handleSubmitAnswer}
            variant="primary"
            size="lg"
            fullWidth
          />
        ) : (
          <Button
            title={currentIndex < totalQuestions - 1 ? 'Next Question' : 'See Results'}
            onPress={handleNext}
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<Ionicons name="arrow-forward" size={20} color={colors.textOnPrimary} />}
          />
        )}
      </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  questionCount: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '700',
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(124, 92, 252, 0.15)',
    paddingVertical: spacing.xs / 2,
    paddingHorizontal: spacing.sm,
    borderRadius: spacing.sm,
    marginBottom: spacing.lg,
  },
  typeBadgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  questionText: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xl,
    lineHeight: 32,
  },
  optionsContainer: {
    gap: spacing.md,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: spacing.md,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(124, 92, 252, 0.08)',
  },
  optionCorrect: {
    borderColor: colors.success,
    backgroundColor: 'rgba(74, 222, 128, 0.08)',
  },
  optionWrong: {
    borderColor: colors.error,
    backgroundColor: 'rgba(255, 90, 90, 0.08)',
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionLetterSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionLetterCorrect: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  optionLetterWrong: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  optionLetterText: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  optionLetterTextActive: {
    color: colors.textOnPrimary,
  },
  optionText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  optionTextCorrect: {
    color: colors.success,
    fontWeight: '600',
  },
  optionTextWrong: {
    color: colors.error,
  },
  fillContainer: {
    marginBottom: spacing.lg,
  },
  fillInput: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: spacing.md,
    padding: spacing.md,
    ...typography.body,
    color: colors.text,
    minHeight: 52,
  },
  feedbackCard: {
    marginTop: spacing.xl,
  },
  feedbackCorrect: {
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.25)',
  },
  feedbackWrong: {
    backgroundColor: 'rgba(255, 90, 90, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 90, 90, 0.25)',
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  feedbackTitle: {
    ...typography.h4,
    fontWeight: '700',
  },
  feedbackExplanation: {
    ...typography.body,
    color: colors.textSecondary,
  },
  correctAnswerText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  actionBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});
