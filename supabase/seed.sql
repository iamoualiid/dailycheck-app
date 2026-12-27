-- DailyCheck starter data. Run once in the SQL editor, after schema.sql and after creating your user.
-- Re-running skips rows whose name already exists. Macros are estimates: adjust to your portions.

do $$
declare
  owner uuid;
begin
  -- The SQL editor has no signed-in user, so auth.uid() is null here. Look the owner up instead.
  if (select count(*) from auth.users) <> 1 then
    raise exception 'Expected exactly 1 user in auth.users, found %. Create your user first, and only that one.',
      (select count(*) from auth.users);
  end if;
  select id into owner from auth.users;

  insert into public.hygiene_items (user_id, name, time_of_day, frequency, sort_order) values
    (owner, 'Brush teeth (morning)', 'morning', 'daily', 10),
    (owner, 'Wash face',             'morning', 'daily', 20),
    (owner, 'Deodorant',             'morning', 'daily', 30),
    (owner, 'Shower',                'evening', 'daily', 40),
    (owner, 'Brush teeth (evening)', 'evening', 'daily', 50),
    (owner, 'Floss',                 'evening', 'daily', 60),
    (owner, 'Trim nails',            'anytime', 'weekly', 70),
    (owner, 'Change bed sheets',     'anytime', 'weekly', 80)
  on conflict (user_id, name) do nothing;

  insert into public.meal_templates (user_id, name, protein_g, carbs_g, prep_minutes, ingredients) values
    (owner, 'Tuna sandwich',      30, 40,  5, array['1 can tuna', '2 slices bread', 'lettuce']),
    (owner, 'Chicken and rice',   45, 65, 20, array['150 g chicken breast', '80 g dry rice', 'broccoli']),
    (owner, 'Lentil soup',        22, 45, 15, array['1 cup cooked lentils', 'carrot', 'onion']),
    (owner, 'Yogurt and granola', 22, 50,  2, array['250 g yogurt', '60 g granola'])
  on conflict (user_id, name) do nothing;

  insert into public.wardrobe_items (user_id, name, category, color_name, color_hex, weather, occasion) values
    (owner, 'Black T-shirt', 'top',       'Black', '#1C1C1E', 'warm', 'casual'),
    (owner, 'White shirt',   'top',       'White', '#F4F4F2', 'all',  'smart'),
    (owner, 'Blue jeans',    'bottom',    'Blue',  '#3B5B8C', 'all',  'casual'),
    (owner, 'Grey trousers', 'bottom',    'Grey',  '#7A7D82', 'all',  'smart'),
    (owner, 'Rain jacket',   'outerwear', 'Navy',  '#1F2A44', 'cold', 'casual'),
    (owner, 'Trainers',      'shoes',     'White', '#EDEDEA', 'all',  'casual')
  on conflict (user_id, name) do nothing;
end;
$$;
