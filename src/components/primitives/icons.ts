import type MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import type { SFSymbol } from 'expo-symbols';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

/**
 * Semantic icon names used across the app, mapped to SF Symbols on iOS and
 * Material Icons on Android. Screens refer to icons only by these names.
 */
export const iconMap = {
  search: { ios: 'magnifyingglass', android: 'search' },
  location: { ios: 'mappin.and.ellipse', android: 'place' },
  nearMe: { ios: 'location.fill', android: 'near-me' },
  clock: { ios: 'clock', android: 'schedule' },
  calendar: { ios: 'calendar', android: 'event' },
  calendarBlocked: { ios: 'calendar.badge.exclamationmark', android: 'event-busy' },
  limit: { ios: 'person.badge.clock', android: 'block' },
  ticket: { ios: 'ticket', android: 'confirmation-number' },
  info: { ios: 'info.circle', android: 'info-outline' },
  chevronRight: { ios: 'chevron.right', android: 'chevron-right' },
  close: { ios: 'xmark', android: 'close' },
  bookmark: { ios: 'bookmark', android: 'bookmark-border' },
  bookmarkFilled: { ios: 'bookmark.fill', android: 'bookmark' },
  sparkles: { ios: 'sparkles', android: 'auto-awesome' },
  store: { ios: 'storefront', android: 'storefront' },
  error: { ios: 'exclamationmark.triangle', android: 'error-outline' },
  bell: { ios: 'bell', android: 'notifications-none' },
  account: { ios: 'person.crop.circle', android: 'person-outline' },
  explore: { ios: 'map', android: 'explore' },
  redeem: { ios: 'gift', android: 'redeem' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh' },
  all: { ios: 'square.grid.2x2', android: 'apps' },
  food: { ios: 'fork.knife', android: 'restaurant' },
  coffee: { ios: 'cup.and.saucer', android: 'local-cafe' },
  entertainment: { ios: 'theatermasks', android: 'theaters' },
  wellness: { ios: 'figure.mind.and.body', android: 'spa' },
  bogo: { ios: 'plus.square.on.square', android: 'library-add' },
  services: { ios: 'wrench.and.screwdriver', android: 'handyman' },
  retail: { ios: 'bag', android: 'shopping-bag' },
} as const satisfies Record<string, { ios: SFSymbol; android: MaterialIconName }>;

export type IconName = keyof typeof iconMap;
