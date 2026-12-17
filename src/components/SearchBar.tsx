import { StyleSheet, TextInput } from 'react-native';
import { colors, TOUCH_SIZE } from '../constants/theme';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
}

/** Champ de recherche : filtre sur le titre, le contenu et les tags. */
export function SearchBar({ value, onChangeText }: Props) {
  return (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder="Rechercher (titre, contenu, tag)…"
      placeholderTextColor={colors.muted}
      clearButtonMode="while-editing"
      autoCorrect={false}
      returnKeyType="search"
      accessibilityLabel="Rechercher dans les notes"
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: TOUCH_SIZE,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
