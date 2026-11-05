// Tipos y Modelos de Dominio para BarberGo Global v1.0

export type TipoServicio = 'HOME' | 'SALON';

export type EstadoOrden =
  | 'SEARCHING'    // Cliente solicita corte, buscando barberos
  | 'ACCEPTED'     // Barbero acepta solicitud dentro de 30s
  | 'ON_THE_WAY'   // Barbero en ruta hacia la dirección (streaming GPS activo)
  | 'ARRIVED'      // Barbero a < 50m del destino
  | 'IN_PROGRESS'  // PIN verificado, corte en proceso
  | 'COMPLETED'    // Servicio finalizado, Split capturado
  | 'CANCELLED';

export interface UbicacionGeo {
  lat: number;
  lng: number;
  direccion?: string;
}

export interface ServicioCatalogo {
  id: string;
  nombre: string;
  descripcion: string;
  duracionMinutos: number;
  precioSalon: number;
  precioDomicilio: number;
  icono: string;
  esCrueltyFree?: boolean;
}

export interface Barbero {
  id: string;
  userId: string;
  nombre: string;
  nombreNegocio: string;
  foto: string;
  telefono: string;
  esProveedorDomicilio: boolean;
  esProveedorSalon: boolean;
  saldoBilletera: number;
  ubicacionActual: UbicacionGeo;
  direccionSalon?: string;
  estaOnline: boolean;
  rating: number; // 1.0 - 5.0
  cantidadResenas: number;
  precioPromedio: number;
  tasaNoCancelacion50: number; // 0.0 - 1.0 (ej. 0.98 = 98%)
  tiempoEstimadoLlegadaMin: number;
  especialidades: string[];
  esCrueltyFree: boolean;
  kycVerificado: boolean;
  updatedAt: string;
}

export interface DesgloseIR {
  scoreTotal: number;       // IR (0 a 1)
  sDist: number;            // 35%
  sPrecio: number;          // 20%
  sRating: number;          // 25%
  sEta: number;             // 10%
  sCancel: number;          // 10%
  distanciaKm: number;
}

export interface EstiloIAAdjunto {
  nombreEstilo: string;
  tipoBarba: string;
  notasEstilo: string;
  imagenReferencia: string;
  render3DGenerado: boolean;
}

export interface Orden {
  id: string;
  clienteId: string;
  clienteNombre: string;
  clienteTelefono: string;
  barberoId?: string;
  barbero?: Barbero;
  tipoServicio: TipoServicio;
  estado: EstadoOrden;
  servicioNombre: string;
  servicioDetalle?: ServicioCatalogo;
  precioTotal: number;
  comisionPlataforma: number; // Fee BarberGo (20% a domicilio / 10% salón)
  gananciaBarbero: number;    // 80% a domicilio / 90% salón
  propina: number;
  destino: UbicacionGeo;
  origenBarbero?: UbicacionGeo;
  ubicacionActualBarbero?: UbicacionGeo;
  pinVerificacion: string;   // PIN de 4 dígitos (ej: "8492")
  desgloseIR?: DesgloseIR;
  estiloIA?: EstiloIAAdjunto;
  metodoPago: 'TARJETA' | 'MERCADOPAGO_SPLIT' | 'EFECTIVO' | 'BILLETERA';
  creadoEn: string;
  aceptadoEn?: string;
  iniciadoRutaEn?: string;
  llegadoEn?: string;
  iniciadoServicioEn?: string;
  completadoEn?: string;
  alertaSOS?: boolean;
}

export interface SmartSlot {
  id: string;
  barberoId: string;
  nombreNegocio: string;
  horaInicio: string;
  precioOriginal: number;
  porcentajeDescuento: number; // ej: 30%
  precioFlash: number;
  cuposDisponibles: number;
  expiraEnMinutos: number;
}

export interface TransaccionBilletera {
  id: string;
  barberoId: string;
  tipo: 'SPLIT_ORDEN' | 'PROPINA' | 'RETIRO_BANCARIO' | 'COMISION';
  monto: number;
  descripcion: string;
  fecha: string;
  estado: 'PENDIENTE' | 'COMPLETADO';
}
