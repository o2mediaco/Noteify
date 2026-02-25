import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../common/Input';
import Button from '../common/Button';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const subjects = ['Biology', 'Chemistry', 'Physics', 'Math', 'History', 'Language', 'Other'];

interface NoteDetailsFormProps {
  title: string;
  onTitleChange: (title: string) => void;
  subject: string;
  onSubjectChange: (subject: string) => void;
  tags: string;
  onTagsChange: (tags: string) => void;
  onSave: () => void;
  onBack: () => void;
  saving: boolean;
}

export default function NoteDetailsForm({
  title,
  onTitleChange,
  subject,
  onSubjectChange,
  tags,
  onTagsChange,
  onSave,
  onBack,
  saving,
}: NoteDetailsFormProps) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Note Details</Text>
      <Text style={styles.subheading}>Add some info about your note</Text>

      {/* Title */}
      <Input
        label="Title"
        value={title}
        onChangeText={onTitleChange}
        placeholder="Enter a title for this note"
        leftIcon={<Ionicons name="pencil-outline" size={20} color={colors.textSecondary} />}
      />

      {/* Subject */}
      <Text style={styles.label}>Subject</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subjectContainer}
      >
        {subjects.map((s) => (
          <TouchableOpacity
            key={s}
            style={[
              styles.subjectChip,
              subject === s && styles.subjectChipActive,
            ]}
            onPress={() => onSubjectChange(s)}
          >
            <Text style={[
              styles.subjectChipText,
              subject === s && styles.subjectChipTextActive,
            ]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tags */}
      <Input
        label="Tags (optional)"
        value={tags}
        onChangeText={onTagsChange}
        placeholder="e.g. chapter5, midterm, important"
        hint="Separate tags with commas"
        leftIcon={<Ionicons name="pricetag-outline" size={20} color={colors.textSecondary} />}
      />

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title="Back"
          variant="ghost"
          size="md"
          onPress={onBack}
          leftIcon={<Ionicons name="arrow-back" size={18} color={colors.primary} />}
        />
        <Button
          title="Save Note"
          variant="primary"
          size="lg"
          fullWidth
          onPress={onSave}
          loading={saving}
          rightIcon={!saving ? <Ionicons name="checkmark" size={20} color={colors.textOnPrimary} /> : undefined}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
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
  label: {
    ...typography.label,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  subjectContainer: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  subjectChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  subjectChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  subjectChipText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  subjectChipTextActive: {
    color: colors.textOnPrimary,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
});
