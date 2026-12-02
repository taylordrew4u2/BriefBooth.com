-- Remove Zoom from BriefBooth without rewriting existing booking history.
begin;

do $$
declare job record;
  secret_ids uuid[];
begin
  for job in
    select jobid from cron.job where jobname = 'briefbooth-zoom-meetings'
  loop
    perform cron.unschedule(job.jobid);
  end loop;
  delete from briefbooth_private.zoom_states;
  select coalesce(array_agg(token_secret), '{}'::uuid[]) into secret_ids
  from briefbooth_private.zoom_connections;
  delete from briefbooth_private.zoom_connections;
  delete from vault.secrets where id = any(secret_ids);
  delete from vault.secrets where name like 'briefbooth_zoom_%';
  delete from briefbooth_private.zoom_meetings;
  update public.consultant_settings
  set meeting_url = ''
  where lower(coalesce(meeting_url, '')) ~ '(zoom\.us|zoom\.com)';
  update briefbooth_private.booking_changes
  set old_zoom_meeting = null, old_zoom_url = null
  where old_zoom_meeting is not null or old_zoom_url is not null;
end
$$;

drop trigger if exists a_prepare_zoom_booking on public.bookings;

create or replace function briefbooth_private.reject_zoom_service_modes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if 'zoom' = any(new.meeting_modes) then
    raise exception 'This meeting option is no longer available. Choose Google Meet or in person.';
  end if;
  return new;
end;
$$;

create trigger briefbooth_no_zoom_service_modes
before insert or update of meeting_modes on public.services
for each row execute function briefbooth_private.reject_zoom_service_modes();

create or replace function briefbooth_private.reject_zoom_booking_modes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.meeting_mode = 'zoom' then
    raise exception 'This meeting option is no longer available. Choose Google Meet or in person.';
  end if;
  return new;
end;
$$;

create trigger briefbooth_no_zoom_booking_mode
before insert or update of meeting_mode on public.bookings
for each row execute function briefbooth_private.reject_zoom_booking_modes();

revoke all on function public.zoom_config() from public, anon, authenticated, service_role;
revoke all on function public.zoom_status() from public, anon, authenticated, service_role;
revoke all on function public.zoom_begin() from public, anon, authenticated, service_role;
revoke all on function public.zoom_consume_state(uuid) from public, anon, authenticated, service_role;
revoke all on function public.zoom_consume_context(uuid) from public, anon, authenticated, service_role;
revoke all on function public.zoom_environment_config(text) from public, anon, authenticated, service_role;
revoke all on function public.zoom_store(uuid, jsonb) from public, anon, authenticated, service_role;
revoke all on function public.zoom_store_connection(uuid, jsonb, text) from public, anon, authenticated, service_role;
revoke all on function public.zoom_store_identity(uuid, jsonb, text, text) from public, anon, authenticated, service_role;
revoke all on function public.zoom_revoke_identity(text, timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.zoom_cleanup_items(uuid) from public, anon, authenticated, service_role;
revoke all on function briefbooth_private.create_zoom_meetings() from public, anon, authenticated, service_role;

commit;
