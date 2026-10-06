import type { DealsRepository } from './DealsRepository';
import { mockDealsRepository } from './mockDealsRepository';

export type { DealsRepository } from './DealsRepository';

/** App-wide deals data source. Replace with an API-backed repository in Phase 2. */
export const dealsRepository: DealsRepository = mockDealsRepository;
