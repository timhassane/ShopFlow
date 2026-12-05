INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'products-images',
    'products-images',
    true,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp'
    ]
)
ON CONFLICT (id)
DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Admins can upload product images"
ON storage.objects;

DROP POLICY IF EXISTS "Admins can update product images"
ON storage.objects;

DROP POLICY IF EXISTS "Admins can delete product images"
ON storage.objects;

CREATE POLICY "Admins can upload product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'products-images'
    AND (SELECT public.is_admin())
);

CREATE POLICY "Admins can update product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'products-images'
    AND (SELECT public.is_admin())
)
WITH CHECK (
    bucket_id = 'products-images'
    AND (SELECT public.is_admin())
);

CREATE POLICY "Admins can delete product images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'products-images'
    AND (SELECT public.is_admin())
);