import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../common/Button';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const imageWidth = screenWidth - spacing.lg * 4;
const maxImageHeight = screenHeight * 0.45;

interface ImagePreviewProps {
  imageUri: string;
  onConfirm: () => void;
  onRetake: () => void;
}

export default function ImagePreview({ imageUri, onConfirm, onRetake }: ImagePreviewProps) {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Preview</Text>
      <Text style={styles.subheading}>Check that your notes are readable</Text>

      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      <Text style={styles.hint}>Image looks good? Continue to save your note.</Text>

      <View style={styles.actions}>
        <Button
          title="Retake"
          variant="outline"
          size="md"
          onPress={onRetake}
          leftIcon={<Ionicons name="refresh" size={18} color={colors.primary} />}
          style={styles.retakeButton}
        />
        <Button
          title="Continue"
          variant="primary"
          size="md"
          onPress={onConfirm}
          rightIcon={<Ionicons name="arrow-forward" size={18} color={colors.textOnPrimary} />}
          style={styles.continueButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  heading: {
    ...typography.h3,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subheading: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  imageContainer: {
    borderRadius: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
  },
  image: {
    width: '100%',
    height: Math.min(imageWidth * 1.2, maxImageHeight),
  },
  hint: {
    ...typography.bodySmall,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  retakeButton: {
    flex: 1,
  },
  continueButton: {
    flex: 1,
  },
});
