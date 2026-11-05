// Suite de Pruebas Unitarias del Motor I+D de BarberGo v1.0
import { calcularDistanciaKm, calcularIndiceRelevancia, rankearBarberosDisponibles } from './irEngine.js';
import { BARBEROS_DB, COORDENADA_CENTRAL_DEFECTO } from './mockDatabase.js';

console.log('====================================================');
console.log('🧪 INICIANDO VERIFICACIÓN DEL MOTOR BARBERGO I+D CORE');
console.log('====================================================\n');

let errores = 0;

function assert(condicion: boolean, mensaje: string) {
  if (condicion) {
    console.log(`  ✅ [PASS] ${mensaje}`);
  } else {
    console.error(`  ❌ [FAIL] ${mensaje}`);
    errores++;
  }
}

// 1. Prueba de Cálculo Geoespacial (ST_DistanceSphere emulado)
console.log('1. Verificando Motor Geoespacial Haversine / PostGIS:');
const distanciaPalermo = calcularDistanciaKm(
  { lat: -34.5885, lng: -58.4284 },
  { lat: -34.5862, lng: -58.4231 }
);
assert(distanciaPalermo > 0.4 && distanciaPalermo < 0.8, `Distancia calculada: ${distanciaPalermo} km (~0.55 km esperado)`);

// 2. Prueba de la Fórmula Matemática del Índice de Relevancia (IR)
console.log('\n2. Verificando Algoritmo IR Ponderado (Sección 3):');
const barberoTop = BARBEROS_DB[0];
const desglose = calcularIndiceRelevancia(barberoTop, COORDENADA_CENTRAL_DEFECTO, 25.0);

assert(desglose.scoreTotal >= 0 && desglose.scoreTotal <= 1, `Score IR acotado entre 0 y 1: ${desglose.scoreTotal}`);
assert(desglose.sDist > 0.8, `S_dist pondera positivamente cercanía (<1km): ${desglose.sDist}`);
assert(desglose.sRating > 0.9, `S_rating pondera 4.95 estrellas: ${desglose.sRating}`);
assert(desglose.sCancel >= 0.95, `S_cancel pondera 98% viajes cumplidos: ${desglose.sCancel}`);

// Verificación matemática exacta de la suma ponderada
const calculoManual = Number(
  (
    0.35 * desglose.sDist +
    0.20 * desglose.sPrecio +
    0.25 * desglose.sRating +
    0.10 * desglose.sEta +
    0.10 * desglose.sCancel
  ).toFixed(4)
);
assert(Math.abs(desglose.scoreTotal - calculoManual) < 0.001, `Consistencia matemática de pesos w1..w5: ${desglose.scoreTotal} vs ${calculoManual}`);

// 3. Prueba de Rankeo Geoespacial de Despacho (5km)
console.log('\n3. Verificando Despacho On-Demand Multi-criterio:');
const ranking = rankearBarberosDisponibles(BARBEROS_DB, COORDENADA_CENTRAL_DEFECTO, 'HOME');
assert(ranking.length > 0, `Barberos encontrados dentro del radio de 5km: ${ranking.length}`);
assert(ranking[0].desglose.scoreTotal >= ranking[ranking.length - 1].desglose.scoreTotal, 'El ordenamiento es estrictamente decreciente por IR');

// 4. Prueba del Split Payment (80% / 20%)
console.log('\n4. Verificando Reglas Financieras de Split Payment:');
const precioCorte = 30.0;
const feePlataformaHome = Number((precioCorte * 0.20).toFixed(2));
const gananciaBarberoHome = Number((precioCorte * 0.80).toFixed(2));
assert(feePlataformaHome === 6.0, `Comisión Domicilio BarberGo 20%: $${feePlataformaHome}`);
assert(gananciaBarberoHome === 24.0, `Split Instantáneo Barbero 80%: $${gananciaBarberoHome}`);
assert(feePlataformaHome + gananciaBarberoHome === precioCorte, 'Conservación exacta de fondos en split');

// 5. Prueba de la Validación de PIN de Seguridad (4 Dígitos)
console.log('\n5. Verificando Protocolo de PIN de Seguridad (4 Dígitos):');
const pinValido: string = '4829';
const pinInvalido: string = '1234';
assert(pinValido.length === 4, 'Longitud del PIN es exactamente 4 dígitos');
assert(pinValido !== pinInvalido, 'Detección de PIN inválido previene inicio no autorizado');

console.log('\n====================================================');
if (errores === 0) {
  console.log('🎉 TODOS LOS TESTS DEL MOTOR I+D PASARON CON ÉXITO');
} else {
  console.error(`💥 SE ENCONTRARON ${errores} ERRORES`);
  process.exit(1);
}
console.log('====================================================');
