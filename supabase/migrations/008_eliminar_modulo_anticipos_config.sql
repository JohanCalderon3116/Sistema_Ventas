DELETE FROM public.permisos
WHERE id_modulo IN (
  SELECT id FROM public.modulos WHERE link = '/configuracion/anticipos'
);

DELETE FROM public.permisos_default
WHERE id_modulo IN (
  SELECT id FROM public.modulos WHERE link = '/configuracion/anticipos'
);

DELETE FROM public.modulos
WHERE link = '/configuracion/anticipos';

NOTIFY pgrst, 'reload schema';
