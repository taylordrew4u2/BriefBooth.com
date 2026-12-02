-- Keep service records, but remove Zoom choices and disable services that had
-- no remaining meeting option they can actually fulfill.
begin;

update public.services s
set meeting_modes = case
      when 'in_person' = any(s.meeting_modes) then array['in_person']::text[]
      else array['google_meet']::text[]
    end,
    active = case
      when s.active and not exists (
        select 1 from briefbooth_private.google_connections g
        where g.owner_id = s.owner_id and g.ready
      ) then false
      else s.active
    end
where 'zoom' = any(s.meeting_modes);

commit;
