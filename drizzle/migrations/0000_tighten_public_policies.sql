DROP POLICY IF EXISTS "Anyone can view active overrides" ON public.seo_page_overrides;
CREATE POLICY "Anyone can view active overrides" ON public.seo_page_overrides FOR SELECT
USING (is_active = true OR public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Anyone can submit support messages" ON public.support_messages;
CREATE POLICY "Anyone can submit support messages" ON public.support_messages FOR INSERT
WITH CHECK (
  email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 255
  AND length(message) BETWEEN 1 AND 5000
  AND (name IS NULL OR length(name) <= 100)
  AND (subject IS NULL OR length(subject) <= 200)
  AND (page_url IS NULL OR length(page_url) <= 2000)
);

DROP POLICY IF EXISTS "Anyone can view image overrides" ON public.worksheet_image_overrides;
CREATE POLICY "Anyone can view image overrides" ON public.worksheet_image_overrides FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.worksheets w WHERE w.id = worksheet_id AND coalesce(w.is_archived, false) = false)
  OR public.has_role(auth.uid(), 'admin'::app_role)
);