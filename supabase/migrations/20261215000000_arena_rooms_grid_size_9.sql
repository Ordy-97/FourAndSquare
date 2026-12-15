-- Allow grid_size = 9 (Géant 9x9 & custom 9x9 terrains) in arena_rooms
alter table public.arena_rooms drop constraint if exists arena_rooms_grid_size_check;

alter table public.arena_rooms
  add constraint arena_rooms_grid_size_check
  check (grid_size in (5, 6, 8, 9));
