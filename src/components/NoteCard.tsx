import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../constants/theme';
import type { Note } from '../types/note';
import { displayTitle, formatDate, getExcerpt } from '../utils/notes';
import { TagList } from './TagList';

interface Props {
  note: Note;
  onPress: () => void;
}

/** Une note dans la liste : titre, extrait, date et tags. */
export function NoteCard({ note, onPress }: Props) {
  const title = displayTitle(note);
  const excerpt = getExcerpt(note.content);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`Note ${title}, modifiée le ${formatDate(note.updatedAt)}`}
    >
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {excerpt.length > 0 && (
        <Text style={styles.excerpt} numberOfLines={2}>
          {excerpt}
        </Text>
      )}
      <Text style={styles.date}>{formatDate(note.updatedAt)}</Text>
      <TagList tags={note.tags} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.7,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  excerpt: {
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  date: {
    fontSize: 12,
    color: colors.muted,
  },
});
