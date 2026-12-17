import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { colors } from '@/constants/theme';
import { useNotes } from '@/context/NotesContext';

const MAX_TITLE = 100;
const MAX_CONTENT = 20_000;

/** Formulaire de création (sans id) ou de modification (avec id). */
export function NoteEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { getNote, addNote, updateNote } = useNotes();
  const existing = id ? getNote(id) : undefined;
  const isEditing = existing !== undefined;
  // Hauteur de l'en-tête : le clavier doit remonter le formulaire de cette hauteur en plus.
  const headerHeight = useHeaderHeight();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [content, setContent] = useState(existing?.content ?? '');

  const handleSave = () => {
    // Cas limite : on refuse d'enregistrer une note complètement vide.
    if (!title.trim() && !content.trim()) {
      Alert.alert('Note vide', 'Écrivez au moins un titre ou du contenu avant d’enregistrer.');
      return;
    }

    if (isEditing) {
      updateNote(existing.id, { title: title.trim(), content: content.trim() });
      router.back();
    } else {
      const note = addNote({ title, content });
      // replace : le bouton retour du détail ramènera à la liste, pas au formulaire.
      router.replace({ pathname: '/note/[id]', params: { id: note.id } });
    }
  };

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <Stack.Screen options={{ title: isEditing ? 'Modifier la note' : 'Nouvelle note' }} />
      <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={headerHeight}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Titre</Text>
          <TextInput
            style={styles.titleInput}
            value={title}
            onChangeText={setTitle}
            placeholder="Titre de la note"
            placeholderTextColor={colors.muted}
            maxLength={MAX_TITLE}
            returnKeyType="next"
            accessibilityLabel="Titre de la note"
          />

          <Text style={styles.label}>Contenu</Text>
          <TextInput
            style={styles.contentInput}
            value={content}
            onChangeText={setContent}
            placeholder="Écrivez votre note…"
            placeholderTextColor={colors.muted}
            multiline
            textAlignVertical="top"
            maxLength={MAX_CONTENT}
            accessibilityLabel="Contenu de la note"
          />
          <Text style={styles.counter}>
            {content.length} / {MAX_CONTENT} caractères
          </Text>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.flex}>
            <Button label="Annuler" variant="secondary" onPress={() => router.back()} />
          </View>
          <View style={styles.flex}>
            <Button label="Enregistrer" onPress={handleSave} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  form: {
    gap: 8,
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
  },
  titleInput: {
    minHeight: 48,
    paddingHorizontal: 12,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  contentInput: {
    minHeight: 240,
    padding: 12,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  counter: {
    alignSelf: 'flex-end',
    fontSize: 12,
    color: colors.muted,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
