import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

interface ImageSourcePickerProps {
  onPickCamera: () => void;
  onPickGallery: () => void;
}

export default function ImageSourcePicker({ onPickCamera, onPickGallery }: ImageSourcePickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Choose a source</Text>
      <Text style={styles.subheading}>Take a photo or pick from your gallery</Text>

      <View style={styles.optionsRow}>
        <TouchableOpacity style={styles.optionCard} onPress={onPickCamera} activeOpacity={0.7}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(124, 92, 252, 0.15)' }]}>
            <Ionicons name="camera" size={36} color={colors.primary} />
          </View>
          <Text style={styles.optionTitle}>Take Photo</Text>
          <Text style={styles.optionSubtitle}>Use your camera</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionCard} onPress={onPickGallery} activeOpacity={0.7}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(34, 211, 238, 0.15)' }]}>
            <Ionicons name="images" size={36} color={colors.secondary} />
          </View>
          <Text style={styles.optionTitle}>From Gallery</Text>
          <Text style={styles.optionSubtitle}>Choose an image</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>
        Make sure your notes are well-lit and in focus
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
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
    marginBottom: spacing['2xl'],
  },
  optionsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing['2xl'],
  },
  optionCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  optionTitle: {
    ...typography.h5,
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  optionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hint: {
    ...typography.bodySmall,
    color: colors.textLight,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
