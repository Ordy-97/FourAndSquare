-- Migration: 20261208000000_analytics_platform.sql
-- Description: Add nullable platform column and (platform, created_at) index to analytics_events
--
-- ORDRE DE DÉPLOIEMENT OBLIGATOIRE :
-- Pousser cette migration sur Supabase AVANT de déployer le build frontend qui envoie platform.

alter table analytics_events
  add column if not exists platform text;

create index if not exists idx_analytics_events_platform_time
  on analytics_events (platform, created_at);
