-- Table de suivi des tentatives de commande
CREATE TABLE public.order_rate_limits (
    identifier_hash text NOT NULL,
    window_start timestamptz NOT NULL,
    request_count integer NOT NULL DEFAULT 0,

    CONSTRAINT order_rate_limits_pkey
    PRIMARY KEY (identifier_hash, window_start),

    CONSTRAINT order_rate_limits_count_check
    CHECK (request_count >= 0)
);

-- Activer la protection RLS
ALTER TABLE public.order_rate_limits
ENABLE ROW LEVEL SECURITY;

-- Interdire l'acces direct aux visiteurs et administrateurs
REVOKE ALL ON TABLE public.order_rate_limits
FROM PUBLIC, anon, authenticated;

-- Autoriser uniquement le rôle serveur
GRANT ALL ON TABLE public.order_rate_limits
TO service_role;


-- Fonction de limitation des commandes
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

    IF p_identifier_hash IS NULL
       OR length(p_identifier_hash) <> 64
       OR p_max_requests < 1
       OR p_max_requests > 100 THEN
        RAISE EXCEPTION 'Parametres de limitation invalides.';
    END IF;

    -- Definir automatiquement une fenetre d'une heure
    v_window_start :=
        date_trunc('hour', now() AT TIME ZONE 'UTC')
        AT TIME ZONE 'UTC';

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


-- Proteger la fonction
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