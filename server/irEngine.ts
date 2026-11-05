// Motor de Matching y Algoritmo Geoespacial (I+D Core)
// BarberGo Edición Global v1.0 - Especificación Técnica

import { Barbero, DesgloseIR, UbicacionGeo } from './types.js';

/**
 * Calcula la distancia ortodrómica en kilómetros entre dos coordenadas
 * Emula la función ST_DistanceSphere de PostGIS con precisión métrica.
 */
export function calcularDistanciaKm(coord1: UbicacionGeo, coord2: UbicacionGeo): number {
  const R = 6371; // Radio medio de la Tierra en kilómetros
  const dLat = (coord2.lat - coord1.lat) * (Math.PI / 180);
  const dLon = (coord2.lng - coord1.lng) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coord1.lat * (Math.PI / 180)) *
      Math.cos(coord2.lat * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(3)); // distancia en km con 3 decimales (precisión a metros)
}

/**
 * Ponderaciones oficiales del algoritmo IR (Índice de Relevancia)
 * w1: Distancia (35%)
 * w2: Precio (20%)
 * w3: Rating (25%)
 * w4: ETA (10%)
 * w5: Tasa no-cancelación (10%)
 */
export const PONDERACIONES_IR = {
  w1_dist: 0.35,
  w2_precio: 0.20,
  w3_rating: 0.25,
  w4_eta: 0.10,
  w5_cancel: 0.10,
};

const RADIO_MAX_KM = 5.0; // d_max = 5 km según especificación
const ETA_MAX_MINUTOS = 45; // ETA límite de normalización

/**
 * Ejecuta el cálculo dinámico del Índice de Relevancia (IR) para un barbero específico
 * respecto al cliente solicitante.
 */
export function calcularIndiceRelevancia(
  barbero: Barbero,
  ubicacionCliente: UbicacionGeo,
  precioMediaZona: number = 25.0
): DesgloseIR {
  // 1. Distancia real euclidiana/esférica
  const distKm = calcularDistanciaKm(barbero.ubicacionActual, ubicacionCliente);

  // S_dist: Inverso de la distancia (1 - d / d_max) acotado en [0, 1]
  const sDist = Math.max(0, Math.min(1, 1 - distKm / RADIO_MAX_KM));

  // S_precio: Competitividad contra la media de la zona
  // Si el precio es más bajo o igual que la media, puntúa alto; si es muy superior, penaliza
  const ratioPrecio = barbero.precioPromedio / Math.max(precioMediaZona, 10);
  const sPrecio = Math.max(0.1, Math.min(1.0, 1.3 - 0.5 * ratioPrecio));

  // S_rating: Promedio de calificaciones del profesional (1 a 5) normalizado
  const sRating = Math.max(0, Math.min(1.0, barbero.rating / 5.0));

  // S_eta: Tiempo estimado de arribo (1 - eta / eta_max)
  const sEta = Math.max(0, Math.min(1.0, 1 - barbero.tiempoEstimadoLlegadaMin / ETA_MAX_MINUTOS));

  // S_cancel: Tasa de no-cancelación de los últimos 50 viajes
  const sCancel = Math.max(0, Math.min(1.0, barbero.tasaNoCancelacion50));

  // Cálculo ponderado: IR = w1*S_dist + w2*S_precio + w3*S_rating + w4*S_eta + w5*S_cancel
  const scoreTotal = Number(
    (
      PONDERACIONES_IR.w1_dist * sDist +
      PONDERACIONES_IR.w2_precio * sPrecio +
      PONDERACIONES_IR.w3_rating * sRating +
      PONDERACIONES_IR.w4_eta * sEta +
      PONDERACIONES_IR.w5_cancel * sCancel
    ).toFixed(4)
  );

  return {
    scoreTotal,
    sDist: Number(sDist.toFixed(3)),
    sPrecio: Number(sPrecio.toFixed(3)),
    sRating: Number(sRating.toFixed(3)),
    sEta: Number(sEta.toFixed(3)),
    sCancel: Number(sCancel.toFixed(3)),
    distanciaKm: distKm,
  };
}

/**
 * Filtra y ordena los barberos candidatos dentro del radio de 5km por mayor Índice de Relevancia (IR)
 */
export function rankearBarberosDisponibles(
  barberos: Barbero[],
  ubicacionCliente: UbicacionGeo,
  tipoServicio: 'HOME' | 'SALON',
  radioMaxKm: number = RADIO_MAX_KM
): { barbero: Barbero; desglose: DesgloseIR }[] {
  // Calcular precio medio de los profesionales en la zona
  const sumaPrecios = barberos.reduce((acc, b) => acc + b.precioPromedio, 0);
  const mediaZona = barberos.length > 0 ? sumaPrecios / barberos.length : 25;

  return barberos
    .filter((b) => {
      if (!b.estaOnline) return false;
      if (tipoServicio === 'HOME' && !b.esProveedorDomicilio) return false;
      if (tipoServicio === 'SALON' && !b.esProveedorSalon) return false;

      const dist = calcularDistanciaKm(b.ubicacionActual, ubicacionCliente);
      return dist <= radioMaxKm;
    })
    .map((barbero) => ({
      barbero,
      desglose: calcularIndiceRelevancia(barbero, ubicacionCliente, mediaZona),
    }))
    .sort((a, b) => b.desglose.scoreTotal - a.desglose.scoreTotal);
}
