-- =============================================================================
-- NEXTCUT AGENCY — Schema inicial de la base de datos
-- Versión: 001
-- Descripción: Tablas principales del sistema de agendamiento para barberías
-- Todas las columnas y comentarios están en español de España.
-- Excepción: identificadores externos de Stripe y Twilio se mantienen en inglés
--            porque son generados por esas APIs y cambiarlos causaría confusión.
-- =============================================================================

-- =============================================================================
-- TABLA: barberias
-- Representa cada negocio de barbería dado de alta en la plataforma.
-- =============================================================================
CREATE TABLE barberias (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre               TEXT        NOT NULL,
  slug                 TEXT        UNIQUE NOT NULL,            -- identificador URL único, ej: "north-cut-madrid"
  numero_whatsapp      TEXT        NOT NULL,                  -- formato E.164, ej: +34600123456
  propietario_id       UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Integración Stripe (nombres en inglés por ser IDs externos)
  stripe_customer_id   TEXT,
  stripe_connect_id    TEXT,

  -- Suscripción y plan
  estado_suscripcion   TEXT        NOT NULL DEFAULT 'trial'
    CONSTRAINT barberias_estado_suscripcion_valido
      CHECK (estado_suscripcion IN ('trial', 'activa', 'pausada', 'cancelada')),
  plan                 TEXT        NOT NULL DEFAULT 'starter'
    CONSTRAINT barberias_plan_valido
      CHECK (plan IN ('starter', 'pro', 'scale')),

  -- Configuración de pagos online (disponible en plan Pro y Scale)
  modo_pago            TEXT        NOT NULL DEFAULT 'ninguno'
    CONSTRAINT barberias_modo_pago_valido
      CHECK (modo_pago IN ('ninguno', 'senal', 'completo')),
  tipo_deposito        TEXT
    CONSTRAINT barberias_tipo_deposito_valido
      CHECK (tipo_deposito IN ('fijo', 'porcentaje')),
  monto_deposito       NUMERIC(10, 2)
    CONSTRAINT barberias_monto_deposito_positivo
      CHECK (monto_deposito IS NULL OR monto_deposito > 0),

  esta_activo          BOOLEAN     NOT NULL DEFAULT TRUE,
  creado_en            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  barberias                    IS 'Negocios de barbería registrados en la plataforma';
COMMENT ON COLUMN barberias.slug               IS 'Identificador único legible para URLs';
COMMENT ON COLUMN barberias.numero_whatsapp    IS 'Número en formato E.164, ej: +34600123456';
COMMENT ON COLUMN barberias.modo_pago          IS 'ninguno = sin cobro online; senal = depósito parcial; completo = pago total al reservar';
COMMENT ON COLUMN barberias.tipo_deposito      IS 'fijo = importe fijo en EUR; porcentaje = % del precio del servicio';
COMMENT ON COLUMN barberias.stripe_connect_id  IS 'Cuenta de Stripe Connect para pagos directos a la barbería';

-- Índice para búsquedas por propietario (dashboard)
CREATE INDEX idx_barberias_propietario ON barberias (propietario_id);

-- -----------------------------------------------------------------------------
-- FUNCIÓN AUXILIAR: devuelve los IDs de las barberías que pertenecen al usuario
-- autenticado actualmente. Se usa en las políticas de RLS para no repetir
-- la misma subconsulta en cada política.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION barberias_del_usuario()
RETURNS SETOF UUID
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT id FROM barberias WHERE propietario_id = auth.uid();
$$;

-- =============================================================================
-- TABLA: barberos
-- Profesionales que trabajan en una barbería. Cada uno tiene su propio horario.
-- =============================================================================
CREATE TABLE barberos (
  id           UUID  PRIMARY KEY DEFAULT gen_random_uuid(),
  barberia_id  UUID  NOT NULL REFERENCES barberias(id) ON DELETE CASCADE,
  nombre       TEXT  NOT NULL,

  -- Estructura del horario en JSONB.
  -- Ejemplo: {"lunes": {"inicio": "09:00", "fin": "18:00"}, "sabado": {...}}
  -- "null" significa día libre. Los días no incluidos también se consideran libres.
  horario      JSONB NOT NULL DEFAULT '{}'
);

COMMENT ON TABLE  barberos         IS 'Profesionales de cada barbería con su disponibilidad horaria';
COMMENT ON COLUMN barberos.horario IS 'Objeto JSONB con la disponibilidad semanal: {dia: {inicio, fin} | null}';

CREATE INDEX idx_barberos_barberia ON barberos (barberia_id);

-- =============================================================================
-- TABLA: servicios
-- Catálogo de servicios ofrecidos por cada barbería (corte, barba, etc.)
-- =============================================================================
CREATE TABLE servicios (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  barberia_id   UUID         NOT NULL REFERENCES barberias(id) ON DELETE CASCADE,
  nombre        TEXT         NOT NULL,
  duracion_min  INTEGER      NOT NULL
    CONSTRAINT servicios_duracion_positiva CHECK (duracion_min > 0),
  precio        NUMERIC(10, 2) NOT NULL
    CONSTRAINT servicios_precio_positivo   CHECK (precio >= 0)
);

COMMENT ON TABLE  servicios              IS 'Catálogo de servicios disponibles en cada barbería';
COMMENT ON COLUMN servicios.duracion_min IS 'Duración del servicio en minutos';
COMMENT ON COLUMN servicios.precio       IS 'Precio en EUR con dos decimales';

CREATE INDEX idx_servicios_barberia ON servicios (barberia_id);

-- =============================================================================
-- TABLA: clientes
-- Clientes registrados en la barbería, identificados por teléfono.
-- UNIQUE(barberia_id, telefono) asegura que un número no se duplica por barbería.
-- =============================================================================
CREATE TABLE clientes (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  barberia_id          UUID        NOT NULL REFERENCES barberias(id) ON DELETE CASCADE,
  telefono             TEXT        NOT NULL,                  -- formato E.164
  nombre               TEXT,
  consentimiento_gdpr  BOOLEAN     NOT NULL DEFAULT FALSE,    -- RGPD: consentimiento explícito del cliente
  consentimiento_en    TIMESTAMPTZ,                           -- fecha/hora del consentimiento
  creado_en            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT clientes_telefono_unico_por_barberia UNIQUE (barberia_id, telefono)
);

COMMENT ON TABLE  clientes                       IS 'Base de clientes de cada barbería, identificados por su número de WhatsApp';
COMMENT ON COLUMN clientes.consentimiento_gdpr   IS 'El cliente aceptó expresamente el tratamiento de sus datos (RGPD)';
COMMENT ON COLUMN clientes.consentimiento_en     IS 'Marca temporal del momento en que se recogió el consentimiento RGPD';

CREATE INDEX idx_clientes_barberia  ON clientes (barberia_id);
CREATE INDEX idx_clientes_telefono  ON clientes (telefono);

-- =============================================================================
-- TABLA: citas
-- Reservas de clientes. Enlaza barbero, servicio y cliente en un horario concreto.
-- =============================================================================
CREATE TABLE citas (
  id                         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  barberia_id                UUID        NOT NULL REFERENCES barberias(id) ON DELETE CASCADE,
  barbero_id                 UUID        NOT NULL REFERENCES barberos(id),
  servicio_id                UUID        NOT NULL REFERENCES servicios(id),
  cliente_id                 UUID        NOT NULL REFERENCES clientes(id),
  inicia_en                  TIMESTAMPTZ NOT NULL,
  estado                     TEXT        NOT NULL DEFAULT 'pendiente'
    CONSTRAINT citas_estado_valido
      CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada', 'no_presentado')),
  estado_pago                TEXT        NOT NULL DEFAULT 'sin_pago'
    CONSTRAINT citas_estado_pago_valido
      CHECK (estado_pago IN ('sin_pago', 'pendiente', 'completado', 'reembolsado')),

  -- IDs externos de Stripe y Twilio (se mantienen en inglés por ser tokens externos)
  stripe_payment_intent_id   TEXT,
  twilio_message_sid         TEXT,

  -- Fecha de expiración para reservas sin confirmar (evita bloquear huecos)
  expira_en                  TIMESTAMPTZ,
  creado_en                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  citas                          IS 'Reservas de clientes en la barbería';
COMMENT ON COLUMN citas.inicia_en               IS 'Fecha y hora de inicio de la cita (zona horaria incluida)';
COMMENT ON COLUMN citas.estado                  IS 'pendiente → confirmada → completada | cancelada | no_presentado';
COMMENT ON COLUMN citas.estado_pago             IS 'sin_pago → pendiente → completado | reembolsado';
COMMENT ON COLUMN citas.expira_en               IS 'Si la cita sigue en pendiente después de esta hora, se libera automáticamente el hueco';
COMMENT ON COLUMN citas.stripe_payment_intent_id IS 'ID del PaymentIntent de Stripe para este cobro';
COMMENT ON COLUMN citas.twilio_message_sid       IS 'SID del mensaje de WhatsApp enviado vía Twilio';

CREATE INDEX idx_citas_barberia    ON citas (barberia_id);
CREATE INDEX idx_citas_barbero     ON citas (barbero_id);
CREATE INDEX idx_citas_cliente     ON citas (cliente_id);
CREATE INDEX idx_citas_inicia_en   ON citas (inicia_en);
CREATE INDEX idx_citas_estado      ON citas (estado);

-- =============================================================================
-- TABLA: suscripciones
-- Historial de suscripciones de Stripe vinculadas a cada barbería.
-- =============================================================================
CREATE TABLE suscripciones (
  id                       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  barberia_id              UUID        NOT NULL REFERENCES barberias(id) ON DELETE CASCADE,

  -- ID externo de Stripe (se mantiene en inglés)
  stripe_subscription_id   TEXT        UNIQUE NOT NULL,

  plan                     TEXT        NOT NULL
    CONSTRAINT suscripciones_plan_valido
      CHECK (plan IN ('starter', 'pro', 'scale')),
  estado                   TEXT        NOT NULL
    CONSTRAINT suscripciones_estado_valido
      CHECK (estado IN ('activa', 'cancelada', 'pausada', 'vencida')),
  periodo_actual_fin       TIMESTAMPTZ NOT NULL,              -- cuándo termina el período de facturación actual
  creado_en                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  suscripciones                        IS 'Suscripciones de Stripe activas o históricas de cada barbería';
COMMENT ON COLUMN suscripciones.stripe_subscription_id IS 'ID de la suscripción en Stripe (sub_xxx)';
COMMENT ON COLUMN suscripciones.periodo_actual_fin     IS 'Fecha en que termina el período de facturación actual';

CREATE INDEX idx_suscripciones_barberia ON suscripciones (barberia_id);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Cada barbería sólo puede ver y modificar sus propios datos.
-- El service role de Supabase omite RLS para las operaciones de backend
-- (webhooks de Stripe y Twilio, chatbot de Claude, etc.)
-- =============================================================================

ALTER TABLE barberias    ENABLE ROW LEVEL SECURITY;
ALTER TABLE barberos     ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicios    ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE citas        ENABLE ROW LEVEL SECURITY;
ALTER TABLE suscripciones ENABLE ROW LEVEL SECURITY;

-- ---- barberias ---------------------------------------------------------------
CREATE POLICY "barberias_ver_propias"
  ON barberias FOR SELECT
  USING (propietario_id = auth.uid());

CREATE POLICY "barberias_insertar_propias"
  ON barberias FOR INSERT
  WITH CHECK (propietario_id = auth.uid());

CREATE POLICY "barberias_actualizar_propias"
  ON barberias FOR UPDATE
  USING (propietario_id = auth.uid())
  WITH CHECK (propietario_id = auth.uid());

CREATE POLICY "barberias_eliminar_propias"
  ON barberias FOR DELETE
  USING (propietario_id = auth.uid());

-- ---- barberos ----------------------------------------------------------------
CREATE POLICY "barberos_ver_propios"
  ON barberos FOR SELECT
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "barberos_insertar_propios"
  ON barberos FOR INSERT
  WITH CHECK (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "barberos_actualizar_propios"
  ON barberos FOR UPDATE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "barberos_eliminar_propios"
  ON barberos FOR DELETE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

-- ---- servicios ---------------------------------------------------------------
CREATE POLICY "servicios_ver_propios"
  ON servicios FOR SELECT
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "servicios_insertar_propios"
  ON servicios FOR INSERT
  WITH CHECK (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "servicios_actualizar_propios"
  ON servicios FOR UPDATE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "servicios_eliminar_propios"
  ON servicios FOR DELETE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

-- ---- clientes ----------------------------------------------------------------
CREATE POLICY "clientes_ver_propios"
  ON clientes FOR SELECT
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "clientes_insertar_propios"
  ON clientes FOR INSERT
  WITH CHECK (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "clientes_actualizar_propios"
  ON clientes FOR UPDATE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "clientes_eliminar_propios"
  ON clientes FOR DELETE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

-- ---- citas -------------------------------------------------------------------
CREATE POLICY "citas_ver_propias"
  ON citas FOR SELECT
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "citas_insertar_propias"
  ON citas FOR INSERT
  WITH CHECK (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "citas_actualizar_propias"
  ON citas FOR UPDATE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

CREATE POLICY "citas_eliminar_propias"
  ON citas FOR DELETE
  USING (barberia_id IN (SELECT barberias_del_usuario()));

-- ---- suscripciones -----------------------------------------------------------
CREATE POLICY "suscripciones_ver_propias"
  ON suscripciones FOR SELECT
  USING (barberia_id IN (SELECT barberias_del_usuario()));

-- Las suscripciones sólo las crea/actualiza el backend vía service role
-- No se crean políticas de INSERT/UPDATE/DELETE para usuarios normales
