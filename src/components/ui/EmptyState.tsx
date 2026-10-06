import { StyleSheet, View } from 'react-native';

import { Icon, type IconName, Text } from '@/components/primitives';
import { useTheme } from '@/theme';

import { Button, type ButtonProps } from './Button';

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
  action?: Pick<ButtonProps, 'title' | 'onPress' | 'icon' | 'variant'>;
}

/** Centered illustration + message for empty, placeholder and error states. */
export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  const { colors, spacing, radius, sizes } = useTheme();
  return (
    <View style={[styles.root, { padding: spacing.xxxl, gap: spacing.lg }]}>
      <View
        style={[
          styles.iconContainer,
          {
            width: sizes.emptyState.iconContainer,
            height: sizes.emptyState.iconContainer,
            borderRadius: radius.pill,
            backgroundColor: colors.primaryTint,
          },
        ]}
      >
        <Icon name={icon} size={sizes.emptyState.icon} color="primaryText" />
      </View>
      <View style={{ gap: spacing.sm, maxWidth: sizes.emptyState.maxTextWidth }}>
        <Text variant="title" align="center">
          {title}
        </Text>
        <Text variant="callout" color="textSecondary" align="center">
          {message}
        </Text>
      </View>
      {action ? <Button variant="secondary" {...action} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
