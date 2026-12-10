import type { Category, FoodType } from '../models';

export const categories: readonly Category[] = [
  { id: 'food', name: 'Food' },
  { id: 'drinks-sweets', name: 'Drinks & Sweets' },
  { id: 'things-to-do', name: 'Things to Do' },
  { id: 'beauty-health-fitness', name: 'Beauty, Health & Fitness' },
  { id: 'services', name: 'Services' },
  { id: 'shopping', name: 'Shopping' },
];

export const foodTypes: readonly FoodType[] = [
  { id: 'burgers-sandwiches', name: 'Burgers & Sandwiches' },
  { id: 'pizza', name: 'Pizza' },
  { id: 'restaurants', name: 'Restaurants' },
  { id: 'fast-food', name: 'Fast Food' },
];
