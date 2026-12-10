import type { DealsRepository } from './DealsRepository';
import { mockDealsRepository } from './mockDealsRepository';
import { supabaseDealsRepository } from './supabaseDealsRepository';

export type { DealsRepository } from './DealsRepository';

/** App-wide deals data source. Set EXPO_PUBLIC_DATA_SOURCE=mock to work offline with sample data. */
export const dealsRepository: DealsRepository =
  process.env.EXPO_PUBLIC_DATA_SOURCE === 'mock' ? mockDealsRepository : supabaseDealsRepository;
