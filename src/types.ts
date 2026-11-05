// Tipos compartidos para la interfaz de BarberGo

export type TipoServicio = 'HOME' | 'SALON';

export type EstadoOrden =
  | 'SEARCHING'
  | 'ACCEPTED'
  | 'ON_THE_WAY'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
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

export interface DesgloseIR {
  scoreTotal: number;
  sDist: number;
  sPrecio: number;
  sRating: number;
  sEta: number;
  sCancel: number;
  distanciaKm: number;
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
  rating: number;
  cantidadResenas: number;
  precioPromedio: number;
  tasaNoCancelacion50: number;
  tiempoEstimadoLlegadaMin: number;
  especialidades: string[];
  esCrueltyFree: boolean;
  kycVerificado: boolean;
  desgloseIR?: DesgloseIR;
  distanciaKm?: number;
  scoreIR?: number;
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
  comisionPlataforma: number;
  gananciaBarbero: number;
  propina: number;
  destino: UbicacionGeo;
  origenBarbero?: UbicacionGeo;
  ubicacionActualBarbero?: UbicacionGeo;
  pinVerificacion: string;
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
  porcentajeDescuento: number;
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
