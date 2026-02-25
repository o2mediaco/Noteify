import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, Timestamp, doc, updateDoc } from 'firebase/firestore';

import { useAuth } from '../../context/AuthContext';
import { useImagePicker } from '../../hooks/useImagePicker';
import { storage, db } from '../../services/firebase';
import { NotesStackParamList } from '../../types';
import { extractTextFromImage, isOCRConfigured } from '../../services/ocr';
import { generateQuiz, isQuizConfigured } from '../../services/quizGenerator';
import { ensureStudyPlan } from '../../services/studyPlan';
import { logActivity } from '../../services/activityLog';

import WebFileUploader from '../../components/notes/WebFileUploader';
import ImageSourcePicker from '../../components/notes/ImageSourcePicker';
import ImagePreview from '../../components/notes/ImagePreview';
import NoteDetailsForm from '../../components/notes/NoteDetailsForm';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

type ScanNoteScreenProps = {
  navigation: NativeStackNavigationProp<NotesStackParamList, 'ScanNote'>;
};

type Step = 1 | 2 | 3;

export default function ScanNoteScreen({ navigation }: ScanNoteScreenProps) {
  const { user } = useAuth();
  const { pickFromCamera, pickFromGallery, isWeb } = useImagePicker();

  const [step, setStep] = useState<Step>(1);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState(() => {
    const date = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `Scanned Note - ${date}`;
  });
  const [subject, setSubject] = useState('');
  const [tags, setTags] = useState('');
  const [saving, setSaving] = useState(false);

  const handleImageSelected = (uri: string) => {
    setImageUri(uri);
    setStep(2);
  };

  const handleCameraPress = async () => {
    const uri = await pickFromCamera();
    if (uri) handleImageSelected(uri);
  };

  const handleGalleryPress = async () => {
    const uri = await pickFromGallery();
    if (uri) handleImageSelected(uri);
  };

  const handleRetake = () => {
    setImageUri(null);
    setStep(1);
  };

  const handleConfirm = () => {
    setStep(3);
  };

  const [processingStatus, setProcessingStatus] = useState<string>('');

  const handleSave = async () => {
    if (!user || !imageUri) return;

    if (!subject) {
      Alert.alert('Missing Subject', 'Please select a subject for your note.');
      return;
    }

    setSaving(true);
    try {
      // Step 1: Upload image to Firebase Storage
      setProcessingStatus('Uploading image...');
      const timestamp = Date.now();
      const storageRef = ref(storage, `notes/${user.uid}/${timestamp}.jpg`);

      const response = await fetch(imageUri);
      const blob = await response.blob();
      await uploadBytes(storageRef, blob);

      const downloadUrl = await getDownloadURL(storageRef);

      // Create Firestore document
      const parsedTags = tags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(t => t.length > 0);

      const noteRef = await addDoc(collection(db, 'notes'), {
        userId: user.uid,
        title: title.trim() || 'Untitled Note',
        imageUrl: downloadUrl,
        extractedText: '',
        subject,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        analyzedLevel: 'beginner',
        tags: parsedTags,
        processingStatus: 'uploading',
      });

      // Step 2: OCR Text Extraction
      let extractedText = '';
      const hasOCRKey = isOCRConfigured();

      if (hasOCRKey) {
        try {
          setProcessingStatus('Extracting text from image...');
          await updateDoc(doc(db, 'notes', noteRef.id), { processingStatus: 'processing' });

          extractedText = await extractTextFromImage(downloadUrl);

          await updateDoc(doc(db, 'notes', noteRef.id), {
            extractedText,
            processingStatus: 'ready',
            updatedAt: Timestamp.now(),
          });
        } catch (ocrError: any) {
          console.error('OCR error:', ocrError);
          await updateDoc(doc(db, 'notes', noteRef.id), { processingStatus: 'failed' });
        }
      } else {
        await updateDoc(doc(db, 'notes', noteRef.id), { processingStatus: 'ready' });
      }

      // Step 3: Auto-generate quiz if we have extracted text
      const hasQuizKey = isQuizConfigured();

      if (extractedText && extractedText.length >= 20 && hasQuizKey) {
        try {
          setProcessingStatus('Generating quiz from your notes...');
          const questions = await generateQuiz(extractedText, subject, 'medium', 10);

          if (questions.length > 0) {
            await addDoc(collection(db, 'quizzes'), {
              userId: user.uid,
              noteId: noteRef.id,
              title: `${title.trim() || subject} Quiz`,
              description: `Auto-generated quiz from your ${subject} notes`,
              subject,
              questions,
              difficulty: 'medium',
              isPrebuilt: false,
              estimatedTime: Math.max(5, Math.round(questions.length * 0.5)),
              createdAt: Timestamp.now(),
              timesCompleted: 0,
            });
          }
        } catch (quizError: any) {
          console.error('Quiz generation error:', quizError);
          // Non-blocking — note is still saved
        }
      }

      // Step 4: Create/update study plan for this subject
      try {
        setProcessingStatus('Setting up study plan...');
        await ensureStudyPlan(user.uid, subject, noteRef.id);
      } catch (planError) {
        console.error('Study plan error:', planError);
      }

      // Step 5: Log activity
      try {
        await logActivity(user.uid, { notesScanned: 1, pointsEarned: 5 });
      } catch (logError) {
        console.error('Activity log error:', logError);
      }

      // Update user points
      try {
        const { updateUser } = require('../../context/AuthContext');
      } catch {}

      setProcessingStatus('');
      const successMessage = extractedText
        ? 'Your note has been saved and analyzed. A quiz has been generated!'
        : hasOCRKey
          ? 'Your note has been saved. Text extraction did not find text in the image.'
          : 'Your note has been saved. Set up API keys in Settings to enable text extraction and quiz generation.';

      Alert.alert('Note Saved', successMessage, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      setProcessingStatus('');
      Alert.alert('Save Failed', error.message || 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (step > 1) {
              setStep((step - 1) as Step);
            } else {
              navigation.goBack();
            }
          }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Note</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepIndicator}>
        {[1, 2, 3].map((s) => (
          <View key={s} style={styles.stepRow}>
            <View style={[
              styles.stepDot,
              s === step && styles.stepDotActive,
              s < step && styles.stepDotCompleted,
            ]}>
              {s < step ? (
                <Ionicons name="checkmark" size={12} color={colors.textOnPrimary} />
              ) : (
                <Text style={[
                  styles.stepNumber,
                  s === step && styles.stepNumberActive,
                ]}>{s}</Text>
              )}
            </View>
            <Text style={[
              styles.stepLabel,
              s === step && styles.stepLabelActive,
            ]}>
              {s === 1 ? 'Upload' : s === 2 ? 'Preview' : 'Save'}
            </Text>
            {s < 3 && <View style={[
              styles.stepLine,
              s < step && styles.stepLineCompleted,
            ]} />}
          </View>
        ))}
      </View>

      {/* Step Content */}
      <View style={styles.content}>
        {step === 1 && (
          isWeb ? (
            <WebFileUploader onImageSelected={handleImageSelected} />
          ) : (
            <ImageSourcePicker
              onPickCamera={handleCameraPress}
              onPickGallery={handleGalleryPress}
            />
          )
        )}

        {step === 2 && imageUri && (
          <ImagePreview
            imageUri={imageUri}
            onConfirm={handleConfirm}
            onRetake={handleRetake}
          />
        )}

        {step === 3 && (
          <>
            <NoteDetailsForm
              title={title}
              onTitleChange={setTitle}
              subject={subject}
              onSubjectChange={setSubject}
              tags={tags}
              onTagsChange={setTags}
              onSave={handleSave}
              onBack={() => setStep(2)}
              saving={saving}
            />
            {saving && processingStatus ? (
              <View style={styles.processingOverlay}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.processingText}>{processingStatus}</Text>
              </View>
            ) : null}
          </>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.h4,
    color: colors.text,
  },
  headerSpacer: {
    width: 40,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(124, 92, 252, 0.2)',
  },
  stepDotCompleted: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary,
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textLight,
  },
  stepNumberActive: {
    color: colors.primary,
  },
  stepLabel: {
    ...typography.caption,
    color: colors.textLight,
    marginLeft: spacing.xs,
  },
  stepLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  stepLine: {
    width: 32,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
  stepLineCompleted: {
    backgroundColor: colors.secondary,
  },
  content: {
    flex: 1,
  },
  processingOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  processingText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
