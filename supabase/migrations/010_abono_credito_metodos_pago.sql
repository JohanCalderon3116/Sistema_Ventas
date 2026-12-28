ALTER TABLE public.movimientos_credito
  ADD COLUMN IF NOT EXISTS id_metodo_pago BIGINT NULL REFERENCES public.metodos_pago(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_movimientos_credito_metodo_pago
  ON public.movimientos_credito (id_metodo_pago);

NOTIFY pgrst, 'reload schema';
