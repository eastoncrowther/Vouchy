/** Ids come from the database, so new categories can appear without an app update. */
export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
}

/** A category id, or `'all'` for no restriction. */
export type CategoryFilter = CategoryId;

/** Food is the only category whose types the app shows today. */
export interface FoodType {
  id: string;
  name: string;
}

/** A food type id, or `'all'` for no restriction. */
export type FoodTypeFilter = string;
