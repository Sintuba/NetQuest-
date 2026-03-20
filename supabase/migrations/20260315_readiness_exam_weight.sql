create or replace function public.calculate_readiness_percentage(p_user_id uuid)
returns integer
language sql
stable
as $$
  with scored_answers as (
    select
      case when ua.is_correct then 1 else 0 end as correct_flag,
      coalesce(m.difficulty_level, 1) as difficulty_level,
      coalesce(ua.confidence_level, 2) as confidence_level,
      coalesce(ua.time_taken_sec, m.estimated_time_sec, 60) as actual_time_sec,
      coalesce(m.estimated_time_sec, 60) as expected_time_sec
    from public.user_answers ua
    join public.missions m on m.id = ua.mission_id
    where ua.user_id = p_user_id
  ),
  study_score as (
    select
      coalesce(
        round(
          avg(
            least(
              100,
              greatest(
                0,
                (correct_flag * 55)
                + (difficulty_level * 7)
                + (confidence_level * 8)
                + case
                    when actual_time_sec <= expected_time_sec then 17
                    when actual_time_sec <= expected_time_sec * 1.5 then 10
                    else 3
                  end
              )
            )
          )
        )::numeric,
        0
      ) as study_score,
      count(*) as answer_count
    from scored_answers
  ),
  ranked_exams as (
    select
      es.score,
      es.mode,
      row_number() over (order by es.started_at desc) as recency_rank
    from public.exam_sessions es
    where es.user_id = p_user_id
      and es.status = 'submitted'
      and es.score is not null
    order by es.started_at desc
    limit 3
  ),
  weighted_exams as (
    select
      score,
      mode,
      recency_rank,
      (
        case recency_rank
          when 1 then 1.0
          when 2 then 0.72
          when 3 then 0.5
          else 0.36
        end
      ) * (
        case
          when mode = 'timed' then 1.08
          else 0.96
        end
      ) as exam_weight
    from ranked_exams
  ),
  exam_score as (
    select
      case
        when coalesce(sum(exam_weight), 0) = 0 then null
        else round(sum(score * exam_weight) / sum(exam_weight))::numeric
      end as exam_score,
      count(*) as exam_count,
      max(case when recency_rank = 1 and mode = 'timed' then 1 else 0 end) as latest_is_timed
    from weighted_exams
  ),
  blended as (
    select
      study_score.study_score,
      study_score.answer_count,
      exam_score.exam_score,
      greatest(
        0.16,
        least(
          0.38,
          0.18
          + greatest(exam_score.exam_count - 1, 0) * 0.08
          + case
              when study_score.answer_count = 0 then 0.14
              when study_score.answer_count < 8 then 0.08
              when study_score.answer_count > 40 then -0.04
              else 0
            end
          + case
              when exam_score.latest_is_timed = 1 then 0.04
              else 0
            end
        )
      ) as exam_weight
    from study_score
    cross join exam_score
  )
  select
    coalesce(
      case
        when exam_score is null then round(study_score)::int
        when answer_count = 0 then round(exam_score)::int
        else round((study_score * (1 - exam_weight)) + (exam_score * exam_weight))::int
      end,
      0
    )
  from blended;
$$;

comment on function public.calculate_readiness_percentage(uuid) is
'Deterministic readiness score using correctness, difficulty, confidence, response time, and recent exam performance.';
