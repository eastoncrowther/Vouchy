import type { IconName } from '@/components/primitives';
import type { BadgeTone } from '@/components/ui';
import type { CategoryId, DealType, DealWithBusiness } from '@/data/models';
import { formatDealBadge, formatDistance } from '@/utils/formatters';

export const categoryIcons: Record<CategoryId, IconName> = {
  food: 'food',
  'coffee-treats': 'coffee',
  entertainment: 'entertainment',
  services: 'services',
  retail: 'retail',
};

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
    `${formatDistance(deal.business.distanceMiles)} away`,
  ].join(', ');
}
