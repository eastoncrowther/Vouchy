-- Real starting data, needed in every environment. Sample businesses live in supabase/seed.sql.

insert into public.areas (id, name, time_zone, latitude, longitude) values
  ('summerlin', 'Summerlin', 'America/Los_Angeles', 36.1500, -115.3330);

insert into public.categories (id, name, sort_order) values
  ('food', 'Food', 1),
  ('drinks-sweets', 'Drinks & Sweets', 2),
  ('things-to-do', 'Things to Do', 3),
  ('beauty-health-fitness', 'Beauty, Health & Fitness', 4),
  ('services', 'Services', 5),
  ('shopping', 'Shopping', 6);

insert into public.subcategories (id, category_id, name, sort_order) values
  ('burgers-sandwiches', 'food', 'Burgers & Sandwiches', 1),
  ('pizza', 'food', 'Pizza', 2),
  ('restaurants', 'food', 'Restaurants', 3),
  ('fast-food', 'food', 'Fast Food', 4);
