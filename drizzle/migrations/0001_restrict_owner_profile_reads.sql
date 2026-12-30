DROP POLICY IF EXISTS "Anyone reads owner profile (anon)" ON public.owner_profile;
DROP POLICY IF EXISTS "Anyone reads owner profile (auth)" ON public.owner_profile;

CREATE POLICY "Admin reads owner profile" ON public.owner_profile
  FOR SELECT
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

REVOKE SELECT ON public.owner_profile FROM anon;