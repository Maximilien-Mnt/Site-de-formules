-- ------------------------------------------------------------
-- Vues statistiques en lecture seule (security_invoker = true)
-- Agrégats lourds : précision par thème, activité par jour.
-- Fichier à NE PAS appliquer ici. Commande :
--   supabase db execute --file supabase/migrations/20261219_stats_views.sql
-- (ou éditeur SQL du tableau de bord Supabase, PG ≥ 15 requis)
-- ------------------------------------------------------------

-- Précision par thème (bonnes = première tentative sans indice)
create view public.v_quiz_accuracy_by_theme with (security_invoker = true) as
select
  theme_id as theme,
  count(*) filter (where correct) as correct,
  count(*) as total,
  round(100.0 * count(*) filter (where correct) / nullif(count(*), 0), 2) as pct
from public.quiz_answers
group by theme_id;

-- Activité par jour (nombre de réponses + secondes passées)
create view public.v_quiz_activity_by_day with (security_invoker = true) as
select
  date(answered_at) as day,
  count(*) as answers,
  sum(coalesce(time_ms, 0))::int / 1000 as seconds
from public.quiz_answers
group by date(answered_at);
