// =============================================================================
// NEXTCUT AGENCY — Tipos TypeScript del schema de Supabase
// Generados manualmente para reflejar exactamente 001_schema_inicial.sql
// Los nombres de tablas y columnas están en español (excepto IDs externos
// de Stripe y Twilio que se mantienen en inglés por coherencia con sus APIs).
//
// IMPORTANTE: Se usan `type` (no `interface`) para que los tipos Row satisfagan
// el constraint GenericTable de Supabase, que requiere Record<string, unknown>.
// Las `interface` son abiertas (declaration merging) y TypeScript no puede
// garantizar en tiempo de compilación que extiendan Record<string, unknown>.
// =============================================================================

// -----------------------------------------------------------------------------
// ENUMERACIONES — valores permitidos en las columnas con CHECK constraints
// -----------------------------------------------------------------------------

export type BarberiaEstadoSuscripcion = 'trial' | 'activa' | 'pausada' | 'cancelada'
export type BarberiaPlan              = 'starter' | 'pro' | 'scale'
export type BarberiaModoPago          = 'ninguno' | 'senal' | 'completo'
export type BarberiaTipoDeposito      = 'fijo' | 'porcentaje'

export type CitaEstado     = 'pendiente' | 'confirmada' | 'cancelada' | 'completada' | 'no_presentado'
export type CitaEstadoPago = 'sin_pago'  | 'pendiente'  | 'completado' | 'reembolsado'

export type SuscripcionEstado = 'activa' | 'cancelada' | 'pausada' | 'vencida'

// -----------------------------------------------------------------------------
// HORARIO DEL BARBERO — estructura del campo JSONB en la tabla barberos
// -----------------------------------------------------------------------------

export type TurnoHorario = {
  inicio: string  // formato HH:MM, ej: "09:00"
  fin:    string  // formato HH:MM, ej: "18:00"
} | null           // null = día libre

export type HorarioSemanal = {
  lunes?:     TurnoHorario
  martes?:    TurnoHorario
  miercoles?: TurnoHorario
  jueves?:    TurnoHorario
  viernes?:   TurnoHorario
  sabado?:    TurnoHorario
  domingo?:   TurnoHorario
}

// -----------------------------------------------------------------------------
// TABLA: barberias
// -----------------------------------------------------------------------------

export type Barberia = {
  id:                   string
  nombre:               string
  slug:                 string
  numero_whatsapp:      string
  propietario_id:       string
  stripe_customer_id:   string | null
  stripe_connect_id:    string | null
  estado_suscripcion:   BarberiaEstadoSuscripcion
  plan:                 BarberiaPlan
  modo_pago:            BarberiaModoPago
  tipo_deposito:        BarberiaTipoDeposito | null
  monto_deposito:       number | null
  esta_activo:          boolean
  creado_en:            string   // TIMESTAMPTZ → string ISO 8601
}

export type NuevaBarberia = Omit<Barberia, 'id' | 'creado_en'> & {
  id?:        string
  creado_en?: string
}

export type ActualizarBarberia = Partial<NuevaBarberia>

// -----------------------------------------------------------------------------
// TABLA: barberos
// -----------------------------------------------------------------------------

export type Barbero = {
  id:          string
  barberia_id: string
  nombre:      string
  horario:     HorarioSemanal
  telefono:    string | null
}

export type NuevoBarbero      = Omit<Barbero, 'id'> & { id?: string; telefono?: string | null }
export type ActualizarBarbero = Partial<NuevoBarbero>

// -----------------------------------------------------------------------------
// TABLA: servicios
// -----------------------------------------------------------------------------

export type Servicio = {
  id:           string
  barberia_id:  string
  nombre:       string
  duracion_min: number
  precio:       number
}

export type NuevoServicio      = Omit<Servicio, 'id'> & { id?: string }
export type ActualizarServicio = Partial<NuevoServicio>

// -----------------------------------------------------------------------------
// TABLA: clientes
// -----------------------------------------------------------------------------

export type Cliente = {
  id:                   string
  barberia_id:          string
  telefono:             string
  nombre:               string | null
  consentimiento_gdpr:  boolean
  consentimiento_en:    string | null   // TIMESTAMPTZ → string ISO 8601
  creado_en:            string
}

export type NuevoCliente = Omit<Cliente, 'id' | 'creado_en' | 'consentimiento_gdpr' | 'consentimiento_en'> & {
  id?:                  string
  creado_en?:           string
  consentimiento_gdpr?: boolean
  consentimiento_en?:   string | null
}
export type ActualizarCliente = Partial<NuevoCliente>

// -----------------------------------------------------------------------------
// TABLA: citas
// -----------------------------------------------------------------------------

export type Cita = {
  id:                        string
  barberia_id:               string
  barbero_id:                string
  servicio_id:               string
  cliente_id:                string
  inicia_en:                 string   // TIMESTAMPTZ → string ISO 8601
  estado:                    CitaEstado
  estado_pago:               CitaEstadoPago
  stripe_payment_intent_id:  string | null
  twilio_message_sid:        string | null
  expira_en:                 string | null
  creado_en:                 string
}

export type NuevaCita = Omit<Cita, 'id' | 'creado_en' | 'stripe_payment_intent_id' | 'twilio_message_sid'> & {
  id?:                       string
  creado_en?:                string
  stripe_payment_intent_id?: string | null
  twilio_message_sid?:       string | null
}
export type ActualizarCita = Partial<NuevaCita>

export type CitaCompleta = Cita & {
  barbero:  Pick<Barbero,  'nombre'>
  servicio: Pick<Servicio, 'nombre' | 'duracion_min' | 'precio'>
  cliente:  Pick<Cliente,  'nombre' | 'telefono'>
}

// -----------------------------------------------------------------------------
// TABLA: suscripciones
// -----------------------------------------------------------------------------

export type Suscripcion = {
  id:                      string
  barberia_id:             string
  stripe_subscription_id:  string
  plan:                    BarberiaPlan
  estado:                  SuscripcionEstado
  periodo_actual_fin:      string   // TIMESTAMPTZ → string ISO 8601
  creado_en:               string
}

export type NuevaSuscripcion      = Omit<Suscripcion, 'id' | 'creado_en'> & { id?: string; creado_en?: string }
export type ActualizarSuscripcion = Partial<NuevaSuscripcion>

// -----------------------------------------------------------------------------
// DATABASE — tipo raíz que describe el schema completo para el cliente Supabase
// Permite tipado fuerte en todas las consultas: supabase.from('barberias').select(...)
// -----------------------------------------------------------------------------

export type Database = {
  public: {
    Tables: {
      barberias: {
        Row:           Barberia
        Insert:        NuevaBarberia
        Update:        ActualizarBarberia
        Relationships: []
      }
      barberos: {
        Row:           Barbero
        Insert:        NuevoBarbero
        Update:        ActualizarBarbero
        Relationships: [
          { foreignKeyName: 'barberos_barberia_id_fkey'; columns: ['barberia_id']; isOneToOne: false; referencedRelation: 'barberias'; referencedColumns: ['id'] }
        ]
      }
      servicios: {
        Row:           Servicio
        Insert:        NuevoServicio
        Update:        ActualizarServicio
        Relationships: [
          { foreignKeyName: 'servicios_barberia_id_fkey'; columns: ['barberia_id']; isOneToOne: false; referencedRelation: 'barberias'; referencedColumns: ['id'] }
        ]
      }
      clientes: {
        Row:           Cliente
        Insert:        NuevoCliente
        Update:        ActualizarCliente
        Relationships: [
          { foreignKeyName: 'clientes_barberia_id_fkey'; columns: ['barberia_id']; isOneToOne: false; referencedRelation: 'barberias'; referencedColumns: ['id'] }
        ]
      }
      citas: {
        Row:           Cita
        Insert:        NuevaCita
        Update:        ActualizarCita
        Relationships: [
          { foreignKeyName: 'citas_barberia_id_fkey';  columns: ['barberia_id'];  isOneToOne: false; referencedRelation: 'barberias'; referencedColumns: ['id'] },
          { foreignKeyName: 'citas_barbero_id_fkey';   columns: ['barbero_id'];   isOneToOne: false; referencedRelation: 'barberos';  referencedColumns: ['id'] },
          { foreignKeyName: 'citas_servicio_id_fkey';  columns: ['servicio_id'];  isOneToOne: false; referencedRelation: 'servicios'; referencedColumns: ['id'] },
          { foreignKeyName: 'citas_cliente_id_fkey';   columns: ['cliente_id'];   isOneToOne: false; referencedRelation: 'clientes';  referencedColumns: ['id'] }
        ]
      }
      suscripciones: {
        Row:           Suscripcion
        Insert:        NuevaSuscripcion
        Update:        ActualizarSuscripcion
        Relationships: [
          { foreignKeyName: 'suscripciones_barberia_id_fkey'; columns: ['barberia_id']; isOneToOne: false; referencedRelation: 'barberias'; referencedColumns: ['id'] }
        ]
      }
    }
    Views:     Record<string, never>
    Functions: Record<string, never>
    Enums:     Record<string, never>
  }
}
