-- Enable realtime INSERT events so signed-in members can be notified of new active listings.
do $$ begin
  alter publication supabase_realtime add table public.marketplace_listings;
exception when duplicate_object then null;
end $$;
