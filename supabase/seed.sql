-- Reference data only (no demo ideas, users or votes).
insert into public.categories (name, description) values
  ('Education', 'Learning, teaching and study tools'),
  ('Finance', 'Banking, budgeting and payments'),
  ('Healthcare', 'Health, wellness and care'),
  ('Entertainment', 'Games, media and leisure'),
  ('Business', 'Operations, sales and company tools'),
  ('Productivity', 'Planning, focus and organisation'),
  ('Social networking', 'Communities and connections'),
  ('Lifestyle', 'Everyday life and hobbies'),
  ('Shopping', 'Retail, discovery and commerce'),
  ('Travel', 'Trips, navigation and local discovery'),
  ('Other', 'Ideas outside the listed categories')
on conflict (name) do nothing;
