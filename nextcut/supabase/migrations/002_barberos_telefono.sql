-- Añade número de WhatsApp a cada barbero para:
--   1. Detectar cuando el barbero escribe al chatbot (flujo barbero)
--   2. Notificar al barbero cuando se crea una cita nueva

ALTER TABLE barberos ADD COLUMN IF NOT EXISTS telefono TEXT;

-- Índice para la búsqueda rápida por teléfono desde el webhook
CREATE INDEX IF NOT EXISTS barberos_telefono_idx ON barberos (telefono);
