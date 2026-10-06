import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/primitives';
import { useTheme } from '@/theme';

export interface SearchBarProps {
  placeholder?: string;
  onSubmit?: (query: string) => void;
}

/** Rounded search field. Phase 1: UI only, search isn't wired up yet. */
export function SearchBar({ placeholder = 'Search deals or places', onSubmit }: SearchBarProps) {
  const { colors, spacing, radius, sizes, typography, maxFontScale } = useTheme();
  const [query, setQuery] = useState('');

  return (
    <View
      style={[
        styles.root,
        {
          minHeight: sizes.control.md,
          paddingHorizontal: spacing.md,
          gap: spacing.sm,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          borderWidth: sizes.hairline,
          borderColor: colors.border,
        },
      ]}
    >
      <Icon name="search" size={sizes.icon.md} color="textSecondary" />
      <TextInput
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={() => onSubmit?.(query)}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.primaryText}
        cursorColor={colors.primaryText}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        maxFontSizeMultiplier={maxFontScale.compact}
        accessibilityLabel="Search deals or places"
        accessibilityRole="search"
        style={[styles.input, typography.body, { color: colors.text, paddingVertical: spacing.sm }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: { flex: 1 },
});
