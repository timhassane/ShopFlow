
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;


CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
    SELECT EXISTS (
        SELECT 1
        FROM public.admins
        WHERE user_id = (SELECT auth.uid())
    );
$function$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;



DROP POLICY IF EXISTS "Public can view products" ON public.products;
DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
DROP POLICY IF EXISTS "Admins can update products" ON public.products;
DROP POLICY IF EXISTS "Admins can delete products" ON public.products;

DROP POLICY IF EXISTS "Public can create orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can view orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can delete orders" ON public.orders;

DROP POLICY IF EXISTS "Admins can view their own record" ON public.admins;



CREATE POLICY "Public can view products"
ON public.products
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can update products"
ON public.products
FOR UPDATE
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can delete products"
ON public.products
FOR DELETE
TO authenticated
USING ((SELECT public.is_admin()));



CREATE POLICY "Public can create orders"
ON public.orders
FOR INSERT
TO anon, authenticated
WITH CHECK (
    statut = 'En attente'
    AND jsonb_typeof(articles) = 'array'
    AND jsonb_array_length(articles) > 0
    AND sous_total >= 0
    AND frais_livraison >= 0
    AND total >= 0
);

CREATE POLICY "Admins can view orders"
ON public.orders
FOR SELECT
TO authenticated
USING ((SELECT public.is_admin()));

CREATE POLICY "Admins can update orders"
ON public.orders
FOR UPDATE
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can delete orders"
ON public.orders
FOR DELETE
TO authenticated
USING ((SELECT public.is_admin()));



CREATE POLICY "Admins can view their own record"
ON public.admins
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));



REVOKE ALL ON TABLE public.admins FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.admins TO authenticated;

GRANT SELECT ON TABLE public.products TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON TABLE public.products TO authenticated;

GRANT SELECT, UPDATE, DELETE
ON TABLE public.orders TO authenticated;

GRANT INSERT (
    client_nom,
    client_telephone,
    client_adresse,
    client_remarques,
    articles,
    sous_total,
    frais_livraison,
    total
)
ON TABLE public.orders TO anon, authenticated;




GRANT USAGE ON SEQUENCE public.products_id_seq TO anon, authenticated;
GRANT USAGE ON SEQUENCE public.orders_id_seq TO anon, authenticated;


