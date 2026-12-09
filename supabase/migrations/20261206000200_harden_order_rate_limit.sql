-- SHOPFLOW - RENFORCEMENT DE LA LIMITATION DES COMMANDES

-- Index pour accelerer le nettoyage des anciens compteurs
CREATE INDEX IF NOT EXISTS order_rate_limits_window_start_idx
ON public.order_rate_limits (window_start);

CREATE OR REPLACE FUNCTION public.check_order_rate_limit(
    p_identifier_hash text,
    p_max_requests integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_count integer;
    v_window_start timestamptz;
BEGIN

    -- Validation stricte des parametres
    IF p_identifier_hash IS NULL
       OR p_identifier_hash !~ '^[0-9a-f]{64}$'
       OR p_max_requests IS NULL
       OR p_max_requests < 1
       OR p_max_requests > 100 THEN

        RAISE EXCEPTION 'Parametres de limitation invalides.';
    END IF;

    -- Nettoyage progressif : maximum 500 anciennes entrees
    WITH anciennes_entrees AS (
        SELECT identifier_hash, window_start
        FROM public.order_rate_limits
        WHERE window_start < now() - interval '48 hours'
        ORDER BY window_start
        LIMIT 500
    )
    DELETE FROM public.order_rate_limits AS limites
    USING anciennes_entrees AS anciennes
    WHERE limites.identifier_hash = anciennes.identifier_hash
      AND limites.window_start = anciennes.window_start;

    -- Fenetre fixe d'une heure en UTC
    v_window_start :=
        date_trunc('hour', now() AT TIME ZONE 'UTC')
        AT TIME ZONE 'UTC';

    -- Incrementation atomique du compteur
    INSERT INTO public.order_rate_limits (
        identifier_hash,
        window_start,
        request_count
    )
    VALUES (
        p_identifier_hash,
        v_window_start,
        1
    )
    ON CONFLICT (identifier_hash, window_start)
    DO UPDATE SET
        request_count =
            public.order_rate_limits.request_count + 1
    RETURNING request_count INTO v_count;

    RETURN v_count <= p_max_requests;

END;
$function$;

-- Conserver les permissions strictes
REVOKE ALL ON FUNCTION public.check_order_rate_limit(
    text,
    integer
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.check_order_rate_limit(
    text,
    integer
)
TO service_role;