-- =============================================================================
-- 0006_nfc_cards.sql
-- Lotes de fabricación, tarjetas NFC (/t/[public_code]) e historial de eventos.
-- Decisión F: código público aleatorio independiente del slug y del UID del chip;
-- código de activación almacenado únicamente como hash SHA-256.
-- Corrección 4: nfc_card_events es solo de inserción (bloquea UPDATE/DELETE/TRUNCATE).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. nfc_card_batches: lotes de emisión/fabricación de tarjetas
-- -----------------------------------------------------------------------------
CREATE TABLE public.nfc_card_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code text NOT NULL UNIQUE CHECK (batch_code ~ '^[A-Z0-9-]{4,24}$'),
  expected_quantity integer NOT NULL CHECK (expected_quantity BETWEEN 1 AND 10000),
  supplier_note text CHECK (supplier_note IS NULL OR char_length(trim(supplier_note)) <= 200),
  created_by_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.nfc_card_batches IS 'Lotes de emisión de tarjetas NFC.';

CREATE TRIGGER trg_nfc_card_batches_updated_at
  BEFORE UPDATE ON public.nfc_card_batches
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.nfc_card_batches ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. nfc_cards: tarjetas físicas vinculables a un perfil profesional
-- Un perfil puede tener varias tarjetas; una tarjeta pertenece como máximo a 1 perfil.
-- -----------------------------------------------------------------------------
CREATE TABLE public.nfc_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.nfc_card_batches(id) ON DELETE RESTRICT,
  -- Código corto aleatorio para /t/[public_code] (excluye caracteres ambiguos 0, O, 1, I, L)
  public_code text NOT NULL UNIQUE CHECK (public_code ~ '^[A-HJ-KM-NP-Z2-9-]{8,16}$'),
  -- Hash SHA-256 del código de activación impreso en el empaque (nunca en claro)
  activation_code_hash text UNIQUE CHECK (
    activation_code_hash IS NULL OR activation_code_hash ~ '^[a-f0-9]{64}$'
  ),
  -- Dato interno opcional de fabricación; NUNCA identificador público ni autenticación
  chip_uid_internal text CHECK (
    chip_uid_internal IS NULL OR char_length(trim(chip_uid_internal)) <= 64
  ),
  label text CHECK (label IS NULL OR char_length(trim(label)) <= 80),
  professional_id uuid REFERENCES public.professional_profiles(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'in_inventory'
    CHECK (status IN ('in_inventory', 'assigned', 'active', 'blocked', 'replaced')),
  linked_at timestamptz,
  blocked_at timestamptz,
  replaced_by_card_id uuid REFERENCES public.nfc_cards(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Reglas de consistencia de estado
  CHECK (status <> 'active' OR professional_id IS NOT NULL),
  CHECK (status <> 'in_inventory' OR professional_id IS NULL),
  CHECK (replaced_by_card_id IS NULL OR replaced_by_card_id <> id)
);

COMMENT ON TABLE public.nfc_cards IS
  'Inventario y ciclo de vida de tarjetas NFC. El código público es independiente del slug y del UID.';
COMMENT ON COLUMN public.nfc_cards.chip_uid_internal IS
  'Dato interno de fabricación; nunca se expone ni se usa como autenticación o identificador público.';

CREATE TRIGGER trg_nfc_cards_updated_at
  BEFORE UPDATE ON public.nfc_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.nfc_cards ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. nfc_card_events: historial cronológico de solo inserción (Corrección 4)
-- -----------------------------------------------------------------------------
CREATE TABLE public.nfc_card_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id uuid NOT NULL REFERENCES public.nfc_cards(id) ON DELETE CASCADE,
  event_type text NOT NULL
    CHECK (event_type IN ('created', 'assigned', 'activated', 'blocked', 'unblocked', 'replaced', 'unlinked')),
  actor_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  note text CHECK (note IS NULL OR char_length(trim(note)) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.nfc_card_events IS
  'Bitácora inmutable (append-only) de eventos por tarjeta NFC. No admite UPDATE, DELETE ni TRUNCATE.';

CREATE OR REPLACE FUNCTION public.prevent_nfc_card_events_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'El historial de eventos de tarjetas NFC es de solo lectura y no admite modificaciones, eliminaciones ni truncado.'
    USING ERRCODE = 'insufficient_privilege';
END;
$$;

CREATE TRIGGER trg_prevent_nfc_card_events_row_mutation
  BEFORE UPDATE OR DELETE ON public.nfc_card_events
  FOR EACH ROW EXECUTE FUNCTION public.prevent_nfc_card_events_mutation();

CREATE TRIGGER trg_prevent_nfc_card_events_truncate
  BEFORE TRUNCATE ON public.nfc_card_events
  FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_nfc_card_events_mutation();

REVOKE UPDATE, DELETE, TRUNCATE ON public.nfc_card_events FROM PUBLIC;

DO $$
DECLARE
  v_role text;
BEGIN
  FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = v_role) THEN
      EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE ON public.nfc_card_events FROM %I', v_role);
    END IF;
  END LOOP;
END;
$$;

ALTER TABLE public.nfc_card_events ENABLE ROW LEVEL SECURITY;
