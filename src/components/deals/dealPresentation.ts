import type { IconName } from '@/components/primitives';
import type { BadgeTone } from '@/components/ui';
import type { CategoryId, DealType, DealWithBusiness } from '@/data/models';
import { formatDealBadge, formatDistance } from '@/utils/formatters';

const categoryIcons: Record<CategoryId, IconName | undefined> = {
  food: 'food',
  'drinks-sweets': 'coffee',
  'things-to-do': 'entertainment',
  'beauty-health-fitness': 'wellness',
  services: 'services',
  shopping: 'retail',
};

/** Categories added in the database after this version shipped get a generic icon. */
export function categoryIcon(id: CategoryId): IconName {
  return categoryIcons[id] ?? 'store';
}

export function dealBadgeTone(type: DealType): BadgeTone {
  return type.kind === 'free' ? 'accent' : 'primary';
}

/** Single spoken summary for a deal card, read by VoiceOver/TalkBack. */
export function dealAccessibilityLabel(deal: DealWithBusiness): string {
  return [
    formatDealBadge(deal.type),
    deal.title,
    `at ${deal.business.name}`,
    deal.category.name,
    `${formatDistance(deal.location.distanceMiles)} away`,
  ].join(', ');
}
