import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

/** Affiche des tags sous forme de petites pastilles « #tag ». */
export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <View style={styles.row} accessibilityLabel={`Tags : ${tags.join(', ')}`}>
      {tags.map((tag) => (
        <Text key={tag} style={styles.tag}>
          #{tag}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 13,
    color: colors.primary,
    backgroundColor: colors.primaryLight,
  },
});
