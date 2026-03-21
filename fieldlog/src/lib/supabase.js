import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

// -------------------------------------------------------
// SUPABASE SQL — run this in your Supabase SQL editor
// -------------------------------------------------------
//
// -- Users are handled by Supabase Auth automatically
//
// -- Jobs table
// create table jobs (
//   id uuid default gen_random_uuid() primary key,
//   user_id uuid references auth.users(id) on delete cascade,
//   title text not null,
//   notes text,
//   address text,
//   lat float,
//   lng float,
//   started_at timestamptz default now(),
//   ended_at timestamptz,
//   status text default 'active', -- active | completed
//   created_at timestamptz default now()
// );
// alter table jobs enable row level security;
// create policy "Users see own jobs" on jobs
//   for all using (auth.uid() = user_id);
//
// -- Photos table
// create table photos (
//   id uuid default gen_random_uuid() primary key,
//   job_id uuid references jobs(id) on delete cascade,
//   user_id uuid references auth.users(id) on delete cascade,
//   storage_path text not null,
//   caption text,
//   type text default 'before', -- before | after | general
//   taken_at timestamptz default now()
// );
// alter table photos enable row level security;
// create policy "Users see own photos" on photos
//   for all using (auth.uid() = user_id);
//
// -- Materials table
// create table materials (
//   id uuid default gen_random_uuid() primary key,
//   job_id uuid references jobs(id) on delete cascade,
//   user_id uuid references auth.users(id) on delete cascade,
//   description text not null,
//   amount numeric(10,2) not null,
//   receipt_path text,
//   added_at timestamptz default now()
// );
// alter table materials enable row level security;
// create policy "Users see own materials" on materials
//   for all using (auth.uid() = user_id);
//
// -- Subscriptions table (Stripe webhook populates this)
// create table subscriptions (
//   id uuid default gen_random_uuid() primary key,
//   user_id uuid references auth.users(id) on delete cascade unique,
//   stripe_customer_id text,
//   stripe_subscription_id text,
//   status text, -- active | trialing | canceled | past_due
//   trial_ends_at timestamptz,
//   current_period_end timestamptz,
//   created_at timestamptz default now()
// );
// alter table subscriptions enable row level security;
// create policy "Users see own subscription" on subscriptions
//   for all using (auth.uid() = user_id);
//
// -- Storage buckets (create in Supabase dashboard)
// -- Bucket name: "photos"  (private, 10MB file limit)
// -- Bucket name: "receipts" (private, 5MB file limit)
