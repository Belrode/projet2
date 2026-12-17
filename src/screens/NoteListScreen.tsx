import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { NoteCard } from '@/components/NoteCard';
import { SearchBar } from '@/components/SearchBar';
import { colors } from '@/constants/theme';
import { useNotes } from '@/context/NotesContext';
import { USE_MOCK } from '@/services/ai';
import { filterNotes, sortByUpdatedDesc } from '@/utils/notes';

export function NoteListScreen() {
  const { notes, loading, storageError } = useNotes();
  const [query, setQuery] = useState('');

  const visibleNotes = filterNotes(sortByUpdatedDesc(notes), query);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.top}>
        {USE_MOCK && <Text style={styles.mock}>Mode démo : réponses IA simulées</Text>}
        {storageError && <ErrorMessage message={storageError} />}
        <SearchBar value={query} onChangeText={setQuery} />
      </View>

      <FlatList
        data={visibleNotes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            onPress={() => router.push({ pathname: '/note/[id]', params: { id: item.id } })}
          />
        )}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {notes.length === 0 ? 'Aucune note pour le moment' : 'Aucun résultat'}
            </Text>
            <Text style={styles.emptyText}>
              {notes.length === 0
                ? 'Appuyez sur « Nouvelle note » pour écrire votre première note.'
                : `Aucune note ne contient « ${query.trim()} ».`}
            </Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <Button label="+ Nouvelle note" onPress={() => router.push('/edit')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  top: {
    gap: 8,
    padding: 12,
    paddingBottom: 4,
  },
  mock: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
  },
  list: {
    flexGrow: 1,
    gap: 10,
    padding: 12,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  emptyText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
  },
  footer: {
    padding: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
