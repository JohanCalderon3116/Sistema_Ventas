CREATE OR REPLACE FUNCTION public.fn_revertir_o_ajustar_saldo_credito()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_cupo_maximo NUMERIC;
  v_saldo_actual NUMERIC;
  v_nuevo_saldo NUMERIC;
  v_delta_old NUMERIC;
  v_delta_new NUMERIC;
BEGIN
  IF TG_OP = 'DELETE' THEN
    SELECT cupo_maximo, saldo_actual
    INTO v_cupo_maximo, v_saldo_actual
    FROM public.creditos
    WHERE id = OLD.id_credito
    FOR UPDATE;

    IF NOT FOUND THEN
      RETURN OLD;
    END IF;

    IF OLD.tipo_movimiento = 'venta' THEN
      v_nuevo_saldo := GREATEST(0, COALESCE(v_saldo_actual, 0) - COALESCE(OLD.valor, 0));
    ELSIF OLD.tipo_movimiento = 'abono' THEN
      v_nuevo_saldo := COALESCE(v_saldo_actual, 0) + COALESCE(OLD.valor, 0);
    ELSE
      RETURN OLD;
    END IF;

    UPDATE public.creditos
    SET
      saldo_actual = v_nuevo_saldo,
      credito_disponible = COALESCE(v_cupo_maximo, 0) - v_nuevo_saldo
    WHERE id = OLD.id_credito;

    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.valor IS NOT DISTINCT FROM OLD.valor
      AND NEW.tipo_movimiento IS NOT DISTINCT FROM OLD.tipo_movimiento
      AND NEW.id_credito IS NOT DISTINCT FROM OLD.id_credito THEN
      RETURN NEW;
    END IF;

    v_delta_old := CASE
      WHEN OLD.tipo_movimiento = 'venta' THEN COALESCE(OLD.valor, 0)
      WHEN OLD.tipo_movimiento = 'abono' THEN -COALESCE(OLD.valor, 0)
      ELSE 0
    END;

    v_delta_new := CASE
      WHEN NEW.tipo_movimiento = 'venta' THEN COALESCE(NEW.valor, 0)
      WHEN NEW.tipo_movimiento = 'abono' THEN -COALESCE(NEW.valor, 0)
      ELSE 0
    END;

    IF NEW.id_credito IS NOT DISTINCT FROM OLD.id_credito THEN
      SELECT cupo_maximo, saldo_actual
      INTO v_cupo_maximo, v_saldo_actual
      FROM public.creditos
      WHERE id = NEW.id_credito
      FOR UPDATE;

      IF NOT FOUND THEN
        RETURN NEW;
      END IF;

      v_nuevo_saldo := COALESCE(v_saldo_actual, 0) - v_delta_old + v_delta_new;

      IF v_nuevo_saldo < 0 THEN
        RAISE EXCEPTION 'El ajuste dejaría saldo negativo en el crédito. Saldo resultante: %', v_nuevo_saldo;
      END IF;

      IF v_nuevo_saldo > COALESCE(v_cupo_maximo, 0) AND v_delta_new > v_delta_old THEN
        RAISE EXCEPTION 'El ajuste supera el cupo máximo del crédito. Cupo máximo: %', v_cupo_maximo;
      END IF;

      UPDATE public.creditos
      SET
        saldo_actual = v_nuevo_saldo,
        credito_disponible = COALESCE(v_cupo_maximo, 0) - v_nuevo_saldo
      WHERE id = NEW.id_credito;

      RETURN NEW;
    END IF;

    SELECT cupo_maximo, saldo_actual
    INTO v_cupo_maximo, v_saldo_actual
    FROM public.creditos
    WHERE id = OLD.id_credito
    FOR UPDATE;

    IF FOUND THEN
      v_nuevo_saldo := GREATEST(0, COALESCE(v_saldo_actual, 0) - v_delta_old);
      UPDATE public.creditos
      SET
        saldo_actual = v_nuevo_saldo,
        credito_disponible = COALESCE(v_cupo_maximo, 0) - v_nuevo_saldo
      WHERE id = OLD.id_credito;
    END IF;

    SELECT cupo_maximo, saldo_actual
    INTO v_cupo_maximo, v_saldo_actual
    FROM public.creditos
    WHERE id = NEW.id_credito
    FOR UPDATE;

    IF FOUND THEN
      v_nuevo_saldo := COALESCE(v_saldo_actual, 0) + v_delta_new;
      IF v_nuevo_saldo < 0 THEN
        RAISE EXCEPTION 'El ajuste dejaría saldo negativo en el crédito destino. Saldo resultante: %', v_nuevo_saldo;
      END IF;
      IF v_nuevo_saldo > COALESCE(v_cupo_maximo, 0) AND v_delta_new > 0 THEN
        RAISE EXCEPTION 'El ajuste supera el cupo máximo del crédito destino. Cupo máximo: %', v_cupo_maximo;
      END IF;
      UPDATE public.creditos
      SET
        saldo_actual = v_nuevo_saldo,
        credito_disponible = COALESCE(v_cupo_maximo, 0) - v_nuevo_saldo
      WHERE id = NEW.id_credito;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$function$;

DROP TRIGGER IF EXISTS trg_revertir_o_ajustar_saldo_credito ON public.movimientos_credito;

CREATE TRIGGER trg_revertir_o_ajustar_saldo_credito
AFTER DELETE OR UPDATE ON public.movimientos_credito
FOR EACH ROW
EXECUTE FUNCTION public.fn_revertir_o_ajustar_saldo_credito();

UPDATE public.creditos
SET
  saldo_actual = 150000,
  credito_disponible = cupo_maximo - 150000
WHERE id = 98
  AND id_cliente = 326
  AND cupo_maximo = 500000
  AND saldo_actual = 332000;
