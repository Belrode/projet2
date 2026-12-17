import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { ACTION_LABELS } from '../services/prompts';
import type { AiResult } from '../services/ai';
import { Button } from './Button';
import { TagList } from './TagList';

interface Props {
  result: AiResult;
  onAccept: () => void;
  onReject: () => void;
}

const ACCEPT_HINT: Record<AiResult['action'], string> = {
  summarize: 'Le résumé sera ajouté au début de la note.',
  fixSpelling: 'Le texte corrigé remplacera le contenu de la note.',
  suggestTags: 'Ces tags remplaceront les tags actuels de la note.',
};

/** Proposition de l'IA : rien n'est modifié tant que l'utilisateur n'a pas accepté. */
export function AiSuggestionCard({ result, onAccept, onReject }: Props) {
  return (
    <View style={styles.card} accessibilityLabel={`Proposition de l'IA : ${ACTION_LABELS[result.action]}`}>
      <Text style={styles.title}>✨ Proposition : {ACTION_LABELS[result.action]}</Text>

      {result.action === 'suggestTags' ? (
        <TagList tags={result.tags} />
      ) : (
        <ScrollView style={styles.textBox} nestedScrollEnabled>
          <Text style={styles.text} selectable>
            {result.text}
          </Text>
        </ScrollView>
      )}

      <Text style={styles.hint}>{ACCEPT_HINT[result.action]}</Text>

      <View style={styles.actions}>
        <View style={styles.flex}>
          <Button label="Refuser" variant="secondary" onPress={onReject} />
        </View>
        <View style={styles.flex}>
          <Button label="Accepter" onPress={onAccept} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  textBox: {
    maxHeight: 220,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  flex: {
    flex: 1,
  },
});
