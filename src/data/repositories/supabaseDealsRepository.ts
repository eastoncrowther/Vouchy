import { getSupabase } from '@/lib/supabase';

import type { Area, Category, Coordinates, DealWithBusiness, FoodType } from '../models';

import { type DealRow, toDeal } from './dealRow';
import type { DealsRepository } from './DealsRepository';

interface SearchOptions {
  p_category?: string;
  p_subcategory?: string;
  p_kind?: string;
  p_open_now?: boolean;
  p_featured_only?: boolean;
  p_deal_ids?: readonly string[];
}

async function search(near: Coordinates, options: SearchOptions = {}): Promise<DealWithBusiness[]> {
  const { data, error } = await getSupabase().rpc('search_deals', {
    p_latitude: near.latitude,
    p_longitude: near.longitude,
    ...options,
  });
  if (error) throw new Error(error.message);
  return (data as DealRow[]).map(toDeal);
}

export const supabaseDealsRepository: DealsRepository = {
  async getAreas() {
    const { data, error } = await getSupabase()
      .from('areas')
      .select('id, name, latitude, longitude')
      .overrideTypes<Area[], { merge: false }>();
    if (error) throw new Error(error.message);
    return data;
  },

  async getCategories() {
    const { data, error } = await getSupabase()
      .from('categories')
      .select('id, name')
      .order('sort_order')
      .overrideTypes<Category[], { merge: false }>();
    if (error) throw new Error(error.message);
    return data;
  },

  async getFoodTypes() {
    const { data, error } = await getSupabase()
      .from('subcategories')
      .select('id, name')
      .eq('category_id', 'food')
      .order('sort_order')
      .overrideTypes<FoodType[], { merge: false }>();
    if (error) throw new Error(error.message);
    return data;
  },

  getFeaturedDeals: (near) => search(near, { p_featured_only: true }),

  getDeals: ({ category, foodType, offer, openNow }, near) =>
    search(near, {
      ...(category !== 'all' && { p_category: category }),
      ...(foodType !== 'all' && { p_subcategory: foodType }),
      ...(offer && { p_kind: offer }),
      p_open_now: openNow,
    }),

  async getDealById(id, near) {
    const [deal] = await search(near, { p_deal_ids: [id] });
    return deal ?? null;
  },

  getDealsByIds: (ids, near) => search(near, { p_deal_ids: ids }),
};
