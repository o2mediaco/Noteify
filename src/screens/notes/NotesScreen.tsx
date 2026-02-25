import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { NotesStackParamList } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

type NotesNav = NativeStackNavigationProp<NotesStackParamList, 'NotesList'>;

interface NoteData {
  id: string;
  title: string;
  subject: string;
  createdAt: Date;
  analyzedLevel: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  imageUrl?: string;
}

interface FolderData {
  id: string;
  name: string;
  color: string;
  noteCount: number;
}

const subjectColors: Record<string, string> = {
  'Biology': colors.secondary,
  'Chemistry': colors.primary,
  'Physics': colors.accent,
  'Math': colors.warning,
  'History': colors.gold,
  'English': colors.gems,
};

function getSubjectColor(subject: string): string {
  return subjectColors[subject] || colors.primary;
}

export default function NotesScreen() {
  const navigation = useNavigation<NotesNav>();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [notes, setNotes] = useState<NoteData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const notesQuery = query(
      collection(db, 'notes'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      notesQuery,
      (snapshot) => {
        const fetchedNotes: NoteData[] = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data.title,
            subject: data.subject,
            createdAt: data.createdAt?.toDate?.() || new Date(),
            analyzedLevel: data.analyzedLevel || 'beginner',
            tags: data.tags || [],
            imageUrl: data.imageUrl,
          };
        });
        setNotes(fetchedNotes);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching notes:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  // Compute folders from actual notes
  const folders: FolderData[] = React.useMemo(() => {
    const subjectMap = new Map<string, number>();
    notes.forEach(note => {
      subjectMap.set(note.subject, (subjectMap.get(note.subject) || 0) + 1);
    });
    return Array.from(subjectMap.entries()).map(([name, count], index) => ({
      id: String(index + 1),
      name,
      color: getSubjectColor(name),
      noteCount: count,
    }));
  }, [notes]);

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          note.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = !selectedFolder || note.subject === folders.find(f => f.id === selectedFolder)?.name;
    return matchesSearch && matchesFolder;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Notes</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('ScanNote')}>
          <Ionicons name="add" size={24} color={colors.textOnPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search notes..."
          placeholderTextColor={colors.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Scan CTA */}
        <Card variant="elevated" style={styles.scanCta}>
          <View style={styles.scanCtaContent}>
            <View style={styles.scanCtaIcon}>
              <Ionicons name="camera" size={32} color={colors.primary} />
            </View>
            <View style={styles.scanCtaText}>
              <Text style={styles.scanCtaTitle}>Scan New Notes</Text>
              <Text style={styles.scanCtaSubtitle}>
                Take a photo of your notes and let AI analyze them
              </Text>
            </View>
          </View>
          <Button
            title="Scan Now"
            onPress={() => navigation.navigate('ScanNote')}
            variant="primary"
            size="md"
            rightIcon={<Ionicons name="arrow-forward" size={18} color={colors.textOnPrimary} />}
          />
        </Card>

        {/* Folders */}
        {folders.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Folders</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.foldersContainer}
            >
              <TouchableOpacity
                style={[
                  styles.folderChip,
                  !selectedFolder && styles.folderChipActive,
                ]}
                onPress={() => setSelectedFolder(null)}
              >
                <Text style={[
                  styles.folderChipText,
                  !selectedFolder && styles.folderChipTextActive,
                ]}>All</Text>
              </TouchableOpacity>
              {folders.map(folder => (
                <TouchableOpacity
                  key={folder.id}
                  style={[
                    styles.folderChip,
                    selectedFolder === folder.id && styles.folderChipActive,
                    { borderColor: folder.color },
                  ]}
                  onPress={() => setSelectedFolder(folder.id === selectedFolder ? null : folder.id)}
                >
                  <View style={[styles.folderDot, { backgroundColor: folder.color }]} />
                  <Text style={[
                    styles.folderChipText,
                    selectedFolder === folder.id && styles.folderChipTextActive,
                  ]}>{folder.name}</Text>
                  <Text style={styles.folderCount}>{folder.noteCount}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading your notes...</Text>
          </View>
        )}

        {/* Notes List */}
        {!loading && filteredNotes.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recent Notes</Text>
            <View style={styles.notesList}>
              {filteredNotes.map(note => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onPress={() => Alert.alert(
                    note.title,
                    `Subject: ${note.subject}\nLevel: ${note.analyzedLevel}\nTags: ${note.tags.join(', ') || 'None'}\n\nNote detail view coming soon!`
                  )}
                />
              ))}
            </View>
          </>
        )}

        {!loading && filteredNotes.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={colors.textLight} />
            <Text style={styles.emptyTitle}>No notes found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try a different search term' : 'Start by scanning your first note'}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function NoteCard({ note, onPress }: { note: NoteData; onPress: () => void }) {
  const getLevelColor = () => {
    switch (note.analyzedLevel) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'error';
      default: return 'info';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Card variant="outlined" onPress={onPress} style={styles.noteCard}>
      <View style={styles.noteCardHeader}>
        <View style={styles.noteCardIcon}>
          <Ionicons name="document-text" size={24} color={colors.primary} />
        </View>
        <View style={styles.noteCardInfo}>
          <Text style={styles.noteCardTitle}>{note.title}</Text>
          <Text style={styles.noteCardSubject}>{note.subject}</Text>
        </View>
        <Badge label={note.analyzedLevel} variant={getLevelColor()} size="sm" />
      </View>
      <View style={styles.noteCardFooter}>
        <View style={styles.noteCardTags}>
          {note.tags.slice(0, 2).map(tag => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.noteCardDate}>{formatDate(note.createdAt)}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    ...typography.body,
    color: colors.text,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  scanCta: {
    marginBottom: spacing.xl,
  },
  scanCtaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  scanCtaIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(124, 92, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  scanCtaText: {
    flex: 1,
  },
  scanCtaTitle: {
    ...typography.h4,
    color: colors.text,
  },
  scanCtaSubtitle: {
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
  foldersContainer: {
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  folderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  folderChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  folderChipText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  folderChipTextActive: {
    color: colors.textOnPrimary,
  },
  folderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  folderCount: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  loadingState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  notesList: {
    gap: spacing.md,
  },
  noteCard: {
    padding: spacing.md,
  },
  noteCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  noteCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(124, 92, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  noteCardInfo: {
    flex: 1,
  },
  noteCardTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  noteCardSubject: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  noteCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteCardTags: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  tag: {
    backgroundColor: colors.surfaceLight,
    paddingVertical: 2,
    paddingHorizontal: spacing.xs,
    borderRadius: spacing.xs,
  },
  tagText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  noteCardDate: {
    ...typography.caption,
    color: colors.textLight,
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
});
