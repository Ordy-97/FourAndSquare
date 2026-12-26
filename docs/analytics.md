# Analytics FourAndSquare

## Ordre de déploiement (obligatoire)

1. Appliquer la migration [`20261202010000_analytics_device_id.sql`](../supabase/migrations/20261202010000_analytics_device_id.sql) sur Supabase **avant** de déployer le frontend :
   - Ajoute `device_id text` (nullable) sur `analytics_events`.
   - Ajoute l'index `idx_analytics_events_device_time (device_id, created_at)`.
   - Vérifié : la policy RLS `"insert_only"` (`FOR INSERT WITH CHECK (true)`) accepte la nouvelle colonne sans modification.
2. Appliquer [`20261202020000_onboarding_funnel_view.sql`](../supabase/migrations/20261202020000_onboarding_funnel_view.sql) créant la vue `public.onboarding_funnel` (lecture restreinte à `service_role` uniquement).
3. Appliquer [`20261208000000_analytics_platform.sql`](../supabase/migrations/20261208000000_analytics_platform.sql) ajoutant la colonne `platform text` (nullable) et l'index `idx_analytics_events_platform_time` **avant** de déployer le build frontend qui envoie `platform`.
4. Déployer ensuite le build frontend. Les événements antérieurs à la migration restent avec `device_id = null` / `platform = null`.

## Identifiants, contexte et vie privée

| Clé `localStorage`          | Rôle                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `fas_push_device_id`        | Identifiant persistant partagé entre analytics et Web Push (créé paresseusement au premier `track()` ou à l'activation des notifications). |
| `fas_acq_src`               | Paramètre `?src=` capturé au premier chargement (format `^[a-z0-9_-]{1,24}$`), jamais écrasé ensuite.                                      |
| `fas_pwa_installed_tracked` | Flag garantissant l'émission unique de `pwa_installed` (`{ source: 'detected' }`) en mode standalone.                                      |
| `analytics_opt_out`         | `'1'` désactive tout envoi d'événement, toute création de `device_id` et tout flag analytics.                                              |

> **Note iOS (Safari vs PWA installée)** : sur iOS, la PWA ajoutée à l'écran d'accueil dispose d'un stockage isolé de Safari. Un même joueur peut donc avoir deux `device_id` distincts (un dans Safari, un dans la PWA).

### Propriétés enrichies automatiquement

Chaque ligne insérée dans `analytics_events` contient :

- `device_id` : identifiant d'appareil persistant (`fas_push_device_id`)
- `platform` : `'android_app' | 'pwa_ios' | 'pwa_android' | 'web'` (colonne dédiée sur `analytics_events`)
- `properties.display_mode` : `'standalone'` (`matchMedia('(display-mode: standalone)')` ou `navigator.standalone`) ou `'browser'`
- `properties.acq_src` : présent uniquement si `fas_acq_src` est défini

---

## Requêtes de contrôle (Supabase SQL Editor)

### 1. Joueurs actifs ≥ 3 jours distincts

```sql
with active_days as (
  select
    device_id,
    count(distinct (created_at at time zone 'UTC')::date) as distinct_days,
    min(created_at) as first_seen_at,
    max(created_at) as last_seen_at
  from analytics_events
  where device_id is not null
  group by device_id
)
select
  count(*) filter (where distinct_days >= 3) as players_3plus_days,
  count(*) as total_devices
from active_days;

-- Détail par appareil (optionnel) :
select
  device_id,
  count(distinct (created_at at time zone 'UTC')::date) as distinct_days,
  min(created_at) as first_seen_at,
  max(created_at) as last_seen_at
from analytics_events
where device_id is not null
group by device_id
having count(distinct (created_at at time zone 'UTC')::date) >= 3
order by distinct_days desc, last_seen_at desc;
```

### 2. Retour J+1 / J+7 par `device_id`

```sql
with device_days as (
  select distinct
    device_id,
    (created_at at time zone 'UTC')::date as activity_day
  from analytics_events
  where device_id is not null
),
cohorts as (
  select
    device_id,
    min(activity_day) as first_day
  from device_days
  group by device_id
)
select
  count(*) filter (where c.first_day <= (current_date - 1)) as eligible_d1,
  count(*) filter (
    where exists (
      select 1 from device_days d
      where d.device_id = c.device_id and d.activity_day = c.first_day + 1
    )
  ) as retained_d1,
  round(
    100.0 * count(*) filter (
      where exists (
        select 1 from device_days d
        where d.device_id = c.device_id and d.activity_day = c.first_day + 1
      )
    ) / nullif(count(*) filter (where c.first_day <= (current_date - 1)), 0),
    1
  ) as retention_d1_pct,
  count(*) filter (where c.first_day <= (current_date - 7)) as eligible_d7,
  count(*) filter (
    where exists (
      select 1 from device_days d
      where d.device_id = c.device_id and d.activity_day = c.first_day + 7
    )
  ) as retained_d7,
  round(
    100.0 * count(*) filter (
      where exists (
        select 1 from device_days d
        where d.device_id = c.device_id and d.activity_day = c.first_day + 7
      )
    ) / nullif(count(*) filter (where c.first_day <= (current_date - 7)), 0),
    1
  ) as retention_d7_pct
from cohorts c;
```

### 3. Entonnoir `level_started` → `level_completed` (niveau 1 puis 5)

```sql
with steps as (
  select
    count(distinct device_id) filter (
      where event_name = 'level_started' and properties->>'levelId' = 'level-1'
    ) as lvl1_started,
    count(distinct device_id) filter (
      where event_name = 'level_completed' and properties->>'levelId' = 'level-1'
    ) as lvl1_completed,
    count(distinct device_id) filter (
      where event_name = 'level_started' and properties->>'levelId' = 'level-5'
    ) as lvl5_started,
    count(distinct device_id) filter (
      where event_name = 'level_completed' and properties->>'levelId' = 'level-5'
    ) as lvl5_completed
  from analytics_events
  where device_id is not null
)
select
  lvl1_started,
  lvl1_completed,
  round(100.0 * lvl1_completed / nullif(lvl1_started, 0), 1) as lvl1_completion_pct,
  lvl5_started,
  lvl5_completed,
  round(100.0 * lvl5_completed / nullif(lvl5_started, 0), 1) as lvl5_completion_pct,
  round(100.0 * lvl5_completed / nullif(lvl1_started, 0), 1) as funnel_lvl1_to_lvl5_pct
from steps;
```

### 4. Répartition `display_mode`

```sql
-- Répartition globale des événements et appareils par display_mode
select
  coalesce(properties->>'display_mode', 'unknown') as display_mode,
  count(*) as events_count,
  count(distinct device_id) as unique_devices
from analytics_events
where device_id is not null
group by 1
order by unique_devices desc;

-- Détail des détections d'installation PWA (modal vs détecté en standalone)
select
  coalesce(properties->>'source', 'modal') as install_source,
  count(*) as events_count,
  count(distinct device_id) as unique_devices
from analytics_events
where event_name = 'pwa_installed'
group by 1
order by unique_devices desc;
```

### 5. Invitations envoyées par `channel` et nouveaux `device_id` avec `acq_src = 'invite'`

```sql
-- Invitations envoyées par canal et contexte
select
  properties->>'channel' as channel,
  properties->>'context' as context,
  count(*) as invites_sent,
  count(distinct device_id) as unique_senders
from analytics_events
where event_name = 'friend_invite_sent'
group by 1, 2
order by invites_sent desc;

-- Nouveaux device_id acquis avec acq_src = 'invite'
with first_invite_seen as (
  select
    device_id,
    min((created_at at time zone 'UTC')::date) as first_day
  from analytics_events
  where device_id is not null
    and properties->>'acq_src' = 'invite'
  group by device_id
)
select
  first_day,
  count(*) as new_invited_devices
from first_invite_seen
group by first_day
order by first_day desc;
```

### 6. Entonnoir Onboarding ONB-1 (`public.onboarding_funnel`)

```sql
select * from public.onboarding_funnel;
```

Événements associés (propriétés minimales, sans donnée personnelle) :

- `tutorial_step_completed` (`levelId`, `step`, `durationMs`, `refusedTaps`)
- `first_square` (`levelId`, `timeToFirstSquareMs`, `movesBefore`)
- `aimless_detected` (`levelId`, `count`)
- `opponent_intro_seen` (`levelId`)
- `tactical_feedback_shown` (`type`)
- `level_completed` / `level_failed` enrichis de `aimlessMoves` et `refusedTaps` sur les niveaux 1 à 6.

### 7. Répartition par plateforme (`platform`)

```sql
select
  coalesce(platform, 'unknown') as platform,
  count(*) as events_count,
  count(distinct device_id) as unique_devices
from analytics_events
where device_id is not null
group by 1
order by unique_devices desc;
```

### 8. Défi du jour (`daily_*`) et stats communautaires (`daily_results`)

Événements client :

- `daily_viewed` (`date`)
- `daily_started` (`date`, `puzzle_id`)
- `daily_completed` (`date`, `moves`, `stars`, `attempts`)
- `daily_shared` (`date`, `stars`, `moves`, `attempts`, `channel`)
- `daily_streak` (`length`)

```sql
-- Taux de complétion quotidien et moyenne d'étoiles / coups / essais
select
  properties->>'date' as daily_date,
  count(*) filter (where event_name = 'daily_started') as starts,
  count(*) filter (where event_name = 'daily_completed') as completions,
  count(*) filter (where event_name = 'daily_shared') as shares,
  round(
    100.0 * count(*) filter (where event_name = 'daily_completed')
    / nullif(count(*) filter (where event_name = 'daily_started'), 0),
    1
  ) as completion_pct,
  round(avg((properties->>'stars')::numeric) filter (where event_name = 'daily_completed'), 2) as avg_stars
from analytics_events
where event_name like 'daily_%'
group by 1
order by 1 desc;

-- Taux de réussite communautaire anonyme (table daily_results + RPC)
select * from public.get_daily_solve_rate((now() at time zone 'UTC')::date);
```

---

## 9. Événements Socle & Lots L1–L9

| Événement                    | Déclencheur                                 | Propriétés principales                              |
| ---------------------------- | ------------------------------------------- | --------------------------------------------------- |
| `motif_completed`            | Motif réussi en fin de partie               | `motif_id`, `tier`, `level_id`, `mode`              |
| `star_slot_earned`           | Étoile d'emplacement gagnée en Aventure     | `level_id`, `slot` (`win`, `motif`, `challenge`)    |
| `stones_earned`              | Pierres d'angle créditées                   | `amount`, `source`, `chapter_id`                    |
| `sanctuary_tier_built`       | Palier de sanctuaire bâti                   | `chapter_id`, `tier`, `trigger` (`auto`, `catchup`) |
| `build_sequence_skipped`     | Bouton « Passer » durant une construction   | `chapter_id`, `tier`, `elapsed_ms`                  |
| `sanctuary_opened`           | Ouverture de la page Sanctuaire             | `chapter_id`, `from`                                |
| `discovery_shown`            | Première fois affichée                      | `discovery_id`                                      |
| `daily_streak_freeze_used`   | Gel de série consommé au Défi du jour       | `streak_days`                                       |
| `online_terrain_selected`    | Terrain sélectionné (Amical / Partie libre) | `terrain_id`, `rows`, `cols`, `square_sizes`        |
| `account_link_prompted`      | Rappel de liaison de compte affiché         | `moment`, `provider`                                |
| `account_linked`             | Liaison de compte réussie                   | `moment`, `provider`                                |
| `account_link_failed`        | Échec ou annulation de liaison de compte    | `moment`, `provider`, `reason`                      |
| `league_week_joined`         | Entrée dans un groupe de ligue              | `division`                                          |
| `league_week_result`         | Résultat de clôture hebdomadaire            | `division`, `rank`, `outcome`                       |
| `expedition_stage_completed` | Étape d'expédition terminée                 | `expedition_id`, `stage`                            |
| `expedition_completed`       | Expédition terminée                         | `expedition_id`                                     |
| `cosmetic_granted`           | Objet cosmétique acquis                     | `item_id`, `type`, `source`                         |
| `cosmetic_equipped`          | Objet cosmétique équipé                     | `item_id`, `type`, `source`                         |
| `migration_failed`           | Échec de migration d'une sauvegarde locale  | `key`                                               |

---

## 10. Revenus publicitaires (`ad_paid`) & ROAS J0–J7

Chaque impression publicitaire AdMob dont le revenu est connu (`valueMicros > 0` et `currency` non vide) envoie l'événement `ad_paid` dans `analytics_events` (la colonne `platform` existante est renseignée automatiquement ; `analytics_opt_out = '1'` bloque tout envoi).

- **Propriétés** : `{ format: 'rewarded' | 'interstitial', placement, valueMicros, currency }`

### Requête SQL : revenu publicitaire par cohorte d'installation (J0 à J7)

```sql
with install_cohorts as (
  select
    device_id,
    min((created_at at time zone 'UTC')::date) as install_date
  from analytics_events
  where device_id is not null
  group by device_id
),
ad_revenues as (
  select
    e.device_id,
    c.install_date,
    ((e.created_at at time zone 'UTC')::date - c.install_date) as day_since_install,
    e.properties->>'currency' as currency,
    (e.properties->>'valueMicros')::numeric / 1000000.0 as revenue
  from analytics_events e
  join install_cohorts c on c.device_id = e.device_id
  where e.event_name = 'ad_paid'
    and e.device_id is not null
    and (e.properties->>'valueMicros') is not null
    and ((e.created_at at time zone 'UTC')::date - c.install_date) between 0 and 7
)
select
  install_date,
  coalesce(currency, 'UNKNOWN') as currency,
  day_since_install,
  count(*) as paid_impressions,
  count(distinct device_id) as monetized_devices,
  round(sum(revenue), 6) as daily_revenue
from ad_revenues
group by install_date, currency, day_since_install
order by install_date desc, currency, day_since_install asc;

-- Synthèse ROAS J7 (revenu cumulé J0–J7 par cohorte d'installation) :
with install_cohorts as (
  select
    device_id,
    min((created_at at time zone 'UTC')::date) as install_date
  from analytics_events
  where device_id is not null
  group by device_id
),
cohort_sizes as (
  select install_date, count(*) as installed_devices
  from install_cohorts
  group by install_date
),
ad_revenues_d7 as (
  select
    c.install_date,
    e.properties->>'currency' as currency,
    sum((e.properties->>'valueMicros')::numeric / 1000000.0) as revenue_d0_d7
  from analytics_events e
  join install_cohorts c on c.device_id = e.device_id
  where e.event_name = 'ad_paid'
    and e.device_id is not null
    and (e.properties->>'valueMicros') is not null
    and ((e.created_at at time zone 'UTC')::date - c.install_date) between 0 and 7
  group by c.install_date, e.properties->>'currency'
)
select
  s.install_date,
  s.installed_devices,
  coalesce(r.currency, 'USD') as currency,
  round(coalesce(r.revenue_d0_d7, 0), 6) as revenue_d0_d7,
  round(coalesce(r.revenue_d0_d7, 0) / nullif(s.installed_devices, 0), 6) as arpu_d7
from cohort_sizes s
left join ad_revenues_d7 r on r.install_date = s.install_date
order by s.install_date desc, currency;
```
