// Base de Datos en Memoria y Catálogos - BarberGo Global v1.0
import { Barbero, ServicioCatalogo, SmartSlot, Orden, TransaccionBilletera } from './types.js';

// Coordenada central predeterminada (Distrito Barbería & Moda)
export const COORDENADA_CENTRAL_DEFECTO = {
  lat: -34.5885,
  lng: -58.4284,
  direccion: 'Av. Santa Fe 3400, Palermo',
};

// Catálogo de Servicios oficiales
export const SERVICIOS_CATALOGO: ServicioCatalogo[] = [
  {
    id: 'srv-1',
    nombre: 'Corte Degradado Pro (Skin Fade)',
    descripcion: 'Técnica navaja y máquina de precisión, perfilado con acabado mate o brillante.',
    duracionMinutos: 40,
    precioSalon: 18.0,
    precioDomicilio: 25.0,
    icono: 'scissors',
    esCrueltyFree: true,
  },
  {
    id: 'srv-2',
    nombre: 'Perfilado & Barboterapia Spa',
    descripcion: 'Toallas calientes aromatizadas, exfoliación, afeitado a navaja y aceites esenciales.',
    duracionMinutos: 35,
    precioSalon: 15.0,
    precioDomicilio: 22.0,
    icono: 'sparkles',
    esCrueltyFree: true,
  },
  {
    id: 'srv-3',
    nombre: 'Combo VIP: Corte + Barba + Ritual',
    descripcion: 'El servicio insignia de BarberGo: corte completo, perfilado de barba, mascarilla negra y lavado.',
    duracionMinutos: 65,
    precioSalon: 28.0,
    precioDomicilio: 38.0,
    icono: 'crown',
    esCrueltyFree: true,
  },
  {
    id: 'srv-4',
    nombre: 'Corte Tijera Clásico Caballero',
    descripcion: 'Diseño anatómico tradicional ejecutado puramente a tijera para cabello medio y largo.',
    duracionMinutos: 45,
    precioSalon: 16.0,
    precioDomicilio: 23.0,
    icono: 'user-check',
    esCrueltyFree: false,
  },
  {
    id: 'srv-5',
    nombre: 'Coloración Platinado / Mechas Flash',
    descripcion: 'Decoloración profesional y matizado con productos veganos sin amoníaco.',
    duracionMinutos: 90,
    precioSalon: 45.0,
    precioDomicilio: 55.0,
    icono: 'palette',
    esCrueltyFree: true,
  },
];

// Barberos precargados con telemetría y especialidades
export let BARBEROS_DB: Barbero[] = [
  {
    id: 'barber-1',
    userId: 'usr-b-1',
    nombre: 'Mateo "FadeMaster" Silva',
    nombreNegocio: 'Imperio Barber Studio & Mobile',
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    telefono: '+54 9 11 5821-9901',
    esProveedorDomicilio: true,
    esProveedorSalon: true,
    saldoBilletera: 420.5,
    ubicacionActual: {
      lat: -34.5862,
      lng: -58.4231,
      direccion: 'Gorriti 4800, Palermo Soho',
    },
    direccionSalon: 'Honduras 4912, Salón 3, Palermo',
    estaOnline: true,
    rating: 4.95,
    cantidadResenas: 184,
    precioPromedio: 26.0,
    tasaNoCancelacion50: 0.98, // 98%
    tiempoEstimadoLlegadaMin: 9,
    especialidades: ['Degradado / Fade', 'Barboterapia', 'Diseños Navaja'],
    esCrueltyFree: true,
    kycVerificado: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'barber-2',
    userId: 'usr-b-2',
    nombre: 'Lucas "The Blade" Benítez',
    nombreNegocio: 'The Gentleman Barber Club',
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    telefono: '+54 9 11 6344-1182',
    esProveedorDomicilio: true,
    esProveedorSalon: false,
    saldoBilletera: 195.0,
    ubicacionActual: {
      lat: -34.5915,
      lng: -58.4312,
      direccion: 'Malabia 1700, Palermo',
    },
    estaOnline: true,
    rating: 4.88,
    cantidadResenas: 96,
    precioPromedio: 23.0,
    tasaNoCancelacion50: 0.96, // 96%
    tiempoEstimadoLlegadaMin: 14,
    especialidades: ['Corte Tijera Clásico', 'Barba Vikinga', 'Perfilado Rápido'],
    esCrueltyFree: true,
    kycVerificado: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'barber-3',
    userId: 'usr-b-3',
    nombre: 'Ignacio Rossi & Co.',
    nombreNegocio: 'Rossi Vintage Salon & Spa',
    foto: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
    telefono: '+54 9 11 4099-3321',
    esProveedorDomicilio: false,
    esProveedorSalon: true,
    saldoBilletera: 890.0,
    ubicacionActual: {
      lat: -34.582,
      lng: -58.421,
      direccion: 'Av. Coronel Díaz 2100',
    },
    direccionSalon: 'Av. Coronel Díaz 2100, Recoleta / Palermo',
    estaOnline: true,
    rating: 4.92,
    cantidadResenas: 310,
    precioPromedio: 28.0,
    tasaNoCancelacion50: 0.99,
    tiempoEstimadoLlegadaMin: 18,
    especialidades: ['Coloración Platinada', 'Corte Clásico', 'Combo VIP'],
    esCrueltyFree: false,
    kycVerificado: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'barber-4',
    userId: 'usr-b-4',
    nombre: 'Valeria Guzmán Hair Atelier',
    nombreNegocio: 'Guzmán Eco-Barber Lab (Cruelty-Free)',
    foto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    telefono: '+54 9 11 5512-8877',
    esProveedorDomicilio: true,
    esProveedorSalon: true,
    saldoBilletera: 310.0,
    ubicacionActual: {
      lat: -34.594,
      lng: -58.425,
      direccion: 'Serrano 1300, Plaza Serrano',
    },
    direccionSalon: 'Serrano 1300, Galería Soho Local 7',
    estaOnline: true,
    rating: 4.97,
    cantidadResenas: 142,
    precioPromedio: 27.0,
    tasaNoCancelacion50: 1.0, // 100%
    tiempoEstimadoLlegadaMin: 11,
    especialidades: ['Tratamientos Veganos', 'Skin Fade', 'Rituales Orgánicos'],
    esCrueltyFree: true,
    kycVerificado: true,
    updatedAt: new Date().toISOString(),
  },
];

// Ofertas Flash dinámicas de huecos desocupados (Smart Slots con -30%)
export let SMART_SLOTS_DB: SmartSlot[] = [
  {
    id: 'slot-1',
    barberoId: 'barber-1',
    nombreNegocio: 'Imperio Barber Studio & Mobile',
    horaInicio: 'Próximos 35 min (19:30)',
    precioOriginal: 28.0,
    porcentajeDescuento: 30,
    precioFlash: 19.6,
    cuposDisponibles: 1,
    expiraEnMinutos: 25,
  },
  {
    id: 'slot-2',
    barberoId: 'barber-4',
    nombreNegocio: 'Guzmán Eco-Barber Lab',
    horaInicio: 'Próximos 45 min (19:40)',
    precioOriginal: 27.0,
    porcentajeDescuento: 30,
    precioFlash: 18.9,
    cuposDisponibles: 2,
    expiraEnMinutos: 40,
  },
];

// Almacén de Órdenes en Memoria
export let ORDENES_DB: Map<string, Orden> = new Map();

// Historial de Transacciones de Billetera
export let HISTORIAL_TRANSACCIONES: TransaccionBilletera[] = [
  {
    id: 'tx-001',
    barberoId: 'barber-1',
    tipo: 'SPLIT_ORDEN',
    monto: 30.4,
    descripcion: 'Servicio a domicilio - Skin Fade + Barba (80% Split)',
    fecha: 'Hoy, hace 2 horas',
    estado: 'COMPLETADO',
  },
  {
    id: 'tx-002',
    barberoId: 'barber-1',
    tipo: 'PROPINA',
    monto: 5.0,
    descripcion: 'Propina directa cliente VIP',
    fecha: 'Hoy, hace 2 horas',
    estado: 'COMPLETADO',
  },
  {
    id: 'tx-003',
    barberoId: 'barber-1',
    tipo: 'RETIRO_BANCARIO',
    monto: -150.0,
    descripcion: 'Transferencia instantánea CBU / CVU',
    fecha: 'Ayer',
    estado: 'COMPLETADO',
  },
];
