import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AiSuggestionCard } from '@/components/AiSuggestionCard';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { TagList } from '@/components/TagList';
import { colors } from '@/constants/theme';
import { useNotes } from '@/context/NotesContext';
import { AiError, runAiAction, type AiResult } from '@/services/ai';
import { ACTION_LABELS, type AiAction } from '@/services/prompts';
import { displayTitle, formatDate } from '@/utils/notes';

const AI_ACTIONS: AiAction[] = ['summarize', 'fixSpelling', 'suggestTags'];

export function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getNote, updateNote, deleteNote } = useNotes();
  const note = getNote(id);

  // Action IA en cours, erreur éventuelle et proposition en attente de validation.
  const [runningAction, setRunningAction] = useState<AiAction | null>(null);
  const [aiError, setAiError] = useState<{ action: AiAction; message: string } | null>(null);
  const [suggestion, setSuggestion] = useState<AiResult | null>(null);

  if (!note) {
    // Cas possible juste après une suppression, ou avec un lien vers une note inexistante.
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Cette note n’existe pas ou a été supprimée.</Text>
      </View>
    );
  }

  const runAction = async (action: AiAction) => {
    setRunningAction(action);
    setAiError(null);
    setSuggestion(null);
    try {
      setSuggestion(await runAiAction(action, note.content));
    } catch (e) {
      const message = e instanceof AiError ? e.message : 'Une erreur inattendue est survenue.';
      setAiError({ action, message });
    } finally {
      setRunningAction(null);
    }
  };

  /** Applique la proposition de l'IA, seulement après accord de l'utilisateur. */
  const acceptSuggestion = () => {
    if (!suggestion) return;
    if (suggestion.action === 'suggestTags') {
      updateNote(note.id, { tags: suggestion.tags });
    } else if (suggestion.action === 'summarize') {
      updateNote(note.id, { content: `Résumé : ${suggestion.text}\n\n${note.content}` });
    } else {
      updateNote(note.id, { content: suggestion.text });
    }
    setSuggestion(null);
  };

  const confirmDelete = () => {
    Alert.alert('Supprimer la note ?', `« ${displayTitle(note)} » sera définitivement supprimée.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          deleteNote(note.id);
          router.back();
        },
      },
    ]);
  };

  const aiBusy = runningAction !== null || suggestion !== null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: displayTitle(note) }} />

      <View style={styles.section}>
        <Text style={styles.title}>{displayTitle(note)}</Text>
        <Text style={styles.muted}>
          Créée le {formatDate(note.createdAt)}
          {note.updatedAt !== note.createdAt && ` · modifiée le ${formatDate(note.updatedAt)}`}
        </Text>
        <TagList tags={note.tags} />
      </View>

      <Text style={styles.content} selectable>
        {note.content || 'Cette note n’a pas de contenu.'}
      </Text>

      <View style={styles.row}>
        <View style={styles.flex}>
          <Button
            label="Modifier"
            variant="secondary"
            onPress={() => router.push({ pathname: '/edit', params: { id: note.id } })}
            disabled={aiBusy}
          />
        </View>
        <View style={styles.flex}>
          <Button label="Supprimer" variant="danger" onPress={confirmDelete} disabled={aiBusy} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>✨ Assistant IA</Text>
        <View style={styles.row}>
          {AI_ACTIONS.map((action) => (
            <View key={action} style={styles.flex}>
              <Button
                label={ACTION_LABELS[action]}
                variant="secondary"
                onPress={() => runAction(action)}
                loading={runningAction === action}
                disabled={aiBusy}
              />
            </View>
          ))}
        </View>

        {aiError && (
          <ErrorMessage message={aiError.message} onRetry={() => runAction(aiError.action)} />
        )}

        {suggestion && (
          <AiSuggestionCard
            result={suggestion}
            onAccept={acceptSuggestion}
            onReject={() => setSuggestion(null)}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  section: {
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    fontSize: 13,
    color: colors.muted,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
});
