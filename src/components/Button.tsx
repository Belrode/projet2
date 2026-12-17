import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, TOUCH_SIZE } from '../constants/theme';

type Variant = 'primary' | 'secondary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  /** Affiche un indicateur de chargement à la place du texte. */
  loading?: boolean;
  accessibilityLabel?: string;
}

/** Bouton réutilisable avec trois styles : principal, secondaire et danger. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityLabel,
}: Props) {
  const isDisabled = disabled || loading;
  const textColor = variant === 'primary' ? colors.onPrimary : variantColor[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        isDisabled && styles.disabled,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const variantColor: Record<Variant, string> = {
  primary: colors.primary,
  secondary: colors.primary,
  danger: colors.danger,
};

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH_SIZE,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.primaryLight,
  },
  danger: {
    backgroundColor: colors.dangerLight,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
  },
});
