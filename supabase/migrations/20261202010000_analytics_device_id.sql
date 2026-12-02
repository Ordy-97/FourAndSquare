-- Migration: 20261202010000_analytics_device_id.sql
-- Description: Add persistent device_id column and (device_id, created_at) index to analytics_events
--
-- ORDRE DE DÉPLOIEMENT OBLIGATOIRE :
-- Pousser cette migration sur Supabase AVANT de déployer le build frontend qui envoie device_id,
-- sinon les requêtes d'insertion PostgREST échoueront (colonne inconnue).
--
-- VÉRIFICATION RLS :
-- La policy existante "insert_only" sur analytics_events (FOR INSERT WITH CHECK (true))
-- s'applique au niveau ligne et autorise automatiquement l'insertion avec la nouvelle colonne device_id.

alter table analytics_events
  add column if not exists device_id text;

create index if not exists idx_analytics_events_device_time
  on analytics_events (device_id, created_at);
