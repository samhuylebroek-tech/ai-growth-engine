DO $$
DECLARE p int := 0; f int := 0; ws uuid; org uuid; comp uuid; other uuid; snap uuid; obs uuid; u uuid;
BEGIN
  SELECT id INTO u FROM auth.users LIMIT 1;
  SELECT c.workspace_id, c.org_id, c.id INTO ws, org, comp FROM public.competitors c LIMIT 1;
  IF comp IS NULL THEN
    SELECT w.id, w.org_id INTO ws, org FROM public.workspaces w LIMIT 1;
    INSERT INTO public.competitors(org_id, workspace_id, created_by, name, website) VALUES (org, ws, u, 'QA 0103', 'https://example.com') RETURNING id INTO comp;
  END IF;
  INSERT INTO public.competitors(org_id, workspace_id, created_by, name, website) VALUES (org, ws, u, 'QA 0103 b', 'https://example.org') RETURNING id INTO other;
  INSERT INTO public.competitor_snapshots(org_id, workspace_id, created_by, competitor_id, site_url) VALUES (org, ws, u, comp, 'https://example.com') RETURNING id INTO snap;
  BEGIN INSERT INTO public.competitor_observations(org_id,workspace_id,created_by,source_url,competitor_id,kind,category,statement)
    VALUES (org,ws,u,'https://example.com',comp,'verified_fact','offering','hand'); f:=f+1; EXCEPTION WHEN raise_exception THEN p:=p+1; END;
  BEGIN INSERT INTO public.competitor_observations(org_id,workspace_id,created_by,source_url,competitor_id,snapshot_id,kind,category,statement)
    VALUES (org,ws,u,'https://example.com',other,snap,'verified_fact','offering','foreign snapshot'); f:=f+1; EXCEPTION WHEN raise_exception THEN p:=p+1; END;
  INSERT INTO public.competitor_observations(org_id,workspace_id,created_by,source_url,competitor_id,snapshot_id,kind,category,statement)
    VALUES (org,ws,u,'https://example.com',comp,snap,'verified_fact','offering','from check') RETURNING id INTO obs; p:=p+1;
  UPDATE public.competitor_observations SET review_status='relevant' WHERE id=obs; p:=p+1;
  BEGIN UPDATE public.competitor_observations SET statement='edited' WHERE id=obs; f:=f+1; EXCEPTION WHEN raise_exception THEN p:=p+1; END;
  BEGIN INSERT INTO public.competitor_observations(org_id,workspace_id,created_by,source_url,competitor_id,kind,category,statement)
    VALUES (org,ws,u,'https://example.com',comp,'interpretation','offering','manual note'); p:=p+1; EXCEPTION WHEN others THEN f:=f+1; END;
  RAISE EXCEPTION '_RESULT pass=% fail=%', p, f;
END $$;
