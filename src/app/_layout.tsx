import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/constants/theme';
import { NotesProvider } from '@/context/NotesContext';

/**
 * Layout racine : NotesProvider rend les notes accessibles à tous les écrans,
 * et Stack gère la navigation (chaque écran s'empile au-dessus du précédent).
 */
export default function RootLayout() {
  return (
    <NotesProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Mes notes' }} />
        <Stack.Screen name="note/[id]" options={{ title: 'Note' }} />
        <Stack.Screen name="edit" options={{ title: 'Édition', presentation: 'modal' }} />
      </Stack>
    </NotesProvider>
  );
}
