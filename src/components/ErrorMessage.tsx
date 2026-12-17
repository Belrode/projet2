import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { Button } from './Button';

interface Props {
  message: string;
  onRetry?: () => void;
}

/** Message d'erreur visible, avec un bouton « Réessayer » optionnel. */
export function ErrorMessage({ message, onRetry }: Props) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
      {onRetry && <Button label="Réessayer" variant="danger" onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  text: {
    flex: 1,
    fontSize: 14,
    color: colors.danger,
  },
});
