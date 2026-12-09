-- Migration: 20261209010000_lockdown_push_subscriptions_rls.sql
-- Description: Remove permissive public RLS policies on push_subscriptions; all client writes go via push-subscribe Edge Function
--
-- ORDRE DE DÉPLOIEMENT :
-- Déployer l'Edge Function `push-subscribe` (`supabase functions deploy push-subscribe --no-verify-jwt`)
-- avant ou en même temps que cette migration afin de ne pas interrompre l'inscription aux notifications.

alter table public.push_subscriptions enable row level security;

drop policy if exists "select_own" on public.push_subscriptions;
drop policy if exists "insert_own" on public.push_subscriptions;
drop policy if exists "update_own" on public.push_subscriptions;
drop policy if exists "delete_own" on public.push_subscriptions;
