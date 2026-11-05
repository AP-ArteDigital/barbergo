// Servidor Backend BarberGo Global v1.0
// Arquitectura Node.js + Express + WebSockets (Socket.IO)

import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');

import {
  Barbero,
  Orden,
  TipoServicio,
  TransaccionBilletera,
  SmartSlot,
  UbicacionGeo,
} from './types.js';

import {
  BARBEROS_DB,
  SERVICIOS_CATALOGO,
  SMART_SLOTS_DB,
  ORDENES_DB,
  HISTORIAL_TRANSACCIONES,
  COORDENADA_CENTRAL_DEFECTO,
} from './mockDatabase.js';

import {
  calcularDistanciaKm,
  calcularIndiceRelevancia,
  rankearBarberosDisponibles,
} from './irEngine.js';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Control de intervalos de telemetría activa por orden
const intervalosTelemetria = new Map<string, NodeJS.Timeout>();

// ==========================================
// RUTAS DE LA API REST (ESPAÑOL)
// ==========================================

// 1. Estado del Servidor
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    plataforma: 'BarberGo Global Engine v1.0',
    timestamp: new Date().toISOString(),
    barberosActivos: BARBEROS_DB.filter((b) => b.estaOnline).length,
  });
});

// 2. Catálogo de Servicios
app.get('/api/catalog', (req, res) => {
  res.json(SERVICIOS_CATALOGO);
});

// 3. Listado de Barberos con Algoritmo Geoespacial IR
app.get('/api/barbers', (req, res) => {
  const { tipo, lat, lng, crueltyFree, search } = req.query;

  const tipoServicio: TipoServicio = tipo === 'SALON' ? 'SALON' : 'HOME';
  const clienteLat = lat ? parseFloat(lat as string) : COORDENADA_CENTRAL_DEFECTO.lat;
  const clienteLng = lng ? parseFloat(lng as string) : COORDENADA_CENTRAL_DEFECTO.lng;

  const ubicacionCliente: UbicacionGeo = {
    lat: clienteLat,
    lng: clienteLng,
  };

  let barberos = [...BARBEROS_DB];

  // Filtro por texto si se especifica
  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    barberos = barberos.filter(
      (b) =>
        b.nombre.toLowerCase().includes(q) ||
        b.nombreNegocio.toLowerCase().includes(q) ||
        b.especialidades.some((e) => e.toLowerCase().includes(q))
    );
  }

  // Filtro Cruelty-Free / Vegano
  if (crueltyFree === 'true') {
    barberos = barberos.filter((b) => b.esCrueltyFree);
  }

  // Rankeo mediante Algoritmo de Índice de Relevancia (IR)
  const ranking = rankearBarberosDisponibles(barberos, ubicacionCliente, tipoServicio);

  res.json({
    ubicacionCliente,
    tipoServicio,
    totalCandidatos: ranking.length,
    resultados: ranking.map((r) => ({
      ...r.barbero,
      desgloseIR: r.desglose,
      distanciaKm: r.desglose.distanciaKm,
      scoreIR: r.desglose.scoreTotal,
    })),
  });
});

// 4. Cambiar estado Online / Offline de un barbero
app.post('/api/barbers/:id/toggle-online', (req, res) => {
  const { id } = req.params;
  const barbero = BARBEROS_DB.find((b) => b.id === id);

  if (!barbero) {
    return res.status(404).json({ error: 'Barbero no encontrado' });
  }

  barbero.estaOnline = !barbero.estaOnline;
  io.emit('barber:status_changed', {
    barberoId: barbero.id,
    estaOnline: barbero.estaOnline,
  });

  res.json({
    mensaje: `Barbero ahora ${barbero.estaOnline ? 'ONLINE' : 'OFFLINE'}`,
    barbero,
  });
});

// 5. Ofertas Flash / Smart Slots para Salones Físicos (-30%)
app.get('/api/smart-slots', (req, res) => {
  res.json(SMART_SLOTS_DB);
});

app.post('/api/smart-slots/create', (req, res) => {
  const { barberoId, horaInicio, precioOriginal, porcentajeDescuento } = req.body;
  const barbero = BARBEROS_DB.find((b) => b.id === barberoId);

  if (!barbero) {
    return res.status(404).json({ error: 'Barbero no encontrado' });
  }

  const desc = porcentajeDescuento || 30;
  const nuevoSlot: SmartSlot = {
    id: `slot-${Date.now()}`,
    barberoId,
    nombreNegocio: barbero.nombreNegocio,
    horaInicio: horaInicio || 'En 45 minutos',
    precioOriginal: Number(precioOriginal) || barbero.precioPromedio,
    porcentajeDescuento: desc,
    precioFlash: Number(((precioOriginal || barbero.precioPromedio) * (1 - desc / 100)).toFixed(2)),
    cuposDisponibles: 1,
    expiraEnMinutos: 45,
  };

  SMART_SLOTS_DB.push(nuevoSlot);
  io.emit('smart_slot:created', nuevoSlot);

  res.status(201).json(nuevoSlot);
});

// 6. Obtener Órdenes Activas
app.get('/api/orders/active', (req, res) => {
  const ordenes = Array.from(ORDENES_DB.values()).filter(
    (o) => o.estado !== 'COMPLETED' && o.estado !== 'CANCELLED'
  );
  res.json(ordenes);
});

// 7. Módulo Cliente: Solicitar Corte (A Domicilio o En Salón)
app.post('/api/orders/create', (req, res) => {
  const {
    clienteNombre,
    clienteTelefono,
    servicioId,
    tipoServicio,
    destino,
    barberoPreseleccionadoId,
    metodoPago,
    estiloIA,
  } = req.body;

  const servicio = SERVICIOS_CATALOGO.find((s) => s.id === servicioId) || SERVICIOS_CATALOGO[0];
  const tipo: TipoServicio = tipoServicio === 'SALON' ? 'SALON' : 'HOME';
  const precioBase = tipo === 'HOME' ? servicio.precioDomicilio : servicio.precioSalon;

  // Split Fee BarberGo: 20% a domicilio, 10% en salón
  const comisionPorcentaje = tipo === 'HOME' ? 0.20 : 0.10;
  const comisionPlataforma = Number((precioBase * comisionPorcentaje).toFixed(2));
  const gananciaBarbero = Number((precioBase - comisionPlataforma).toFixed(2));

  // Generación de PIN de Seguridad de 4 dígitos (Requisito Crítico Sección 7.2)
  const pinVerificacion = Math.floor(1000 + Math.random() * 9000).toString();

  const ubicacionDestino: UbicacionGeo = destino || {
    lat: COORDENADA_CENTRAL_DEFECTO.lat,
    lng: COORDENADA_CENTRAL_DEFECTO.lng,
    direccion: COORDENADA_CENTRAL_DEFECTO.direccion,
  };

  // Asignación de Barbero
  let barberoAsignado: Barbero | undefined;
  let desgloseIRCalculado: any = undefined;

  if (barberoPreseleccionadoId) {
    barberoAsignado = BARBEROS_DB.find((b) => b.id === barberoPreseleccionadoId);
    if (barberoAsignado) {
      desgloseIRCalculado = calcularIndiceRelevancia(barberoAsignado, ubicacionDestino);
    }
  } else {
    // Despacho Automático: Rankear por Algoritmo IR
    const candidatos = rankearBarberosDisponibles(BARBEROS_DB, ubicacionDestino, tipo);
    if (candidatos.length > 0) {
      barberoAsignado = candidatos[0].barbero;
      desgloseIRCalculado = candidatos[0].desglose;
    } else {
      // Fallback al primer barbero online
      barberoAsignado = BARBEROS_DB[0];
      desgloseIRCalculado = calcularIndiceRelevancia(barberoAsignado, ubicacionDestino);
    }
  }

  const nuevaOrden: Orden = {
    id: `ord-${Date.now()}`,
    clienteId: `cli-${Date.now().toString().slice(-4)}`,
    clienteNombre: clienteNombre || 'Carlos Mendoza',
    clienteTelefono: clienteTelefono || '+54 9 11 4455-6677',
    barberoId: barberoAsignado?.id,
    barbero: barberoAsignado,
    tipoServicio: tipo,
    estado: 'SEARCHING',
    servicioNombre: servicio.nombre,
    servicioDetalle: servicio,
    precioTotal: precioBase,
    comisionPlataforma,
    gananciaBarbero,
    propina: 0,
    destino: ubicacionDestino,
    origenBarbero: barberoAsignado?.ubicacionActual,
    ubicacionActualBarbero: barberoAsignado?.ubicacionActual,
    pinVerificacion,
    desgloseIR: desgloseIRCalculado,
    estiloIA: estiloIA || undefined,
    metodoPago: metodoPago || 'MERCADOPAGO_SPLIT',
    creadoEn: new Date().toISOString(),
  };

  ORDENES_DB.set(nuevaOrden.id, nuevaOrden);

  // Broadcast WebSocket a los barberos en radio de 5km con cuenta regresiva de 30s
  io.emit('order:new_dispatch', {
    orden: nuevaOrden,
    irScore: desgloseIRCalculado?.scoreTotal,
    desgloseIR: desgloseIRCalculado,
    tiempoLimiteSegundos: 30,
  });

  res.status(201).json(nuevaOrden);
});

// 8. Módulo Profesional: Aceptar Solicitud (Estado -> ACCEPTED)
app.post('/api/orders/:id/accept', (req, res) => {
  const { id } = req.params;
  const orden = ORDENES_DB.get(id);

  if (!orden) {
    return res.status(404).json({ error: 'Orden no encontrada' });
  }

  if (orden.estado !== 'SEARCHING') {
    return res.status(400).json({ error: `La orden ya está en estado ${orden.estado}` });
  }

  orden.estado = 'ACCEPTED';
  orden.aceptadoEn = new Date().toISOString();

  // Emulación de preautorización bancaria / retención de fondos
  io.emit('order:updated', {
    ordenId: orden.id,
    estado: orden.estado,
    orden,
    mensaje: 'Solicitud aceptada. Pago preautorizado con éxito.',
  });

  res.json(orden);
});

// 9. Módulo Profesional: Iniciar Viaje (Estado -> ON_THE_WAY + Streaming Telemetría GPS)
app.post('/api/orders/:id/start-trip', (req, res) => {
  const { id } = req.params;
  const orden = ORDENES_DB.get(id);

  if (!orden) {
    return res.status(404).json({ error: 'Orden no encontrada' });
  }

  orden.estado = 'ON_THE_WAY';
  orden.iniciadoRutaEn = new Date().toISOString();

  // Limpiar cualquier intervalo anterior
  if (intervalosTelemetria.has(id)) {
    clearInterval(intervalosTelemetria.get(id)!);
    intervalosTelemetria.delete(id);
  }

  // Coordenadas origen (barbero) y destino (cliente)
  const origenLat = orden.origenBarbero?.lat || orden.destino.lat + 0.015;
  const origenLng = orden.origenBarbero?.lng || orden.destino.lng + 0.012;
  const destLat = orden.destino.lat;
  const destLng = orden.destino.lng;

  let paso = 0;
  const totalPasos = 8; // Simula 8 pasos de telemetría (cada 3 segundos)

  orden.ubicacionActualBarbero = {
    lat: origenLat,
    lng: origenLng,
  };

  io.emit('order:updated', {
    ordenId: orden.id,
    estado: orden.estado,
    orden,
    mensaje: 'El barbero inició su viaje hacia tu domicilio.',
  });

  // Emisor de telemetría GPS cada 3 segundos (Requisito Sección 4)
  const timer = setInterval(() => {
    paso++;
    const t = Math.min(paso / totalPasos, 1.0);

    // Interpolación lineal con ligero jitter de tráfico
    const jitterLat = (Math.random() - 0.5) * 0.0003;
    const jitterLng = (Math.random() - 0.5) * 0.0003;

    const currentLat = origenLat + (destLat - origenLat) * t + (t < 1 ? jitterLat : 0);
    const currentLng = origenLng + (destLng - origenLng) * t + (t < 1 ? jitterLng : 0);

    const nuevaUbicacion: UbicacionGeo = {
      lat: Number(currentLat.toFixed(6)),
      lng: Number(currentLng.toFixed(6)),
    };

    orden.ubicacionActualBarbero = nuevaUbicacion;

    const distanciaRestanteKm = calcularDistanciaKm(nuevaUbicacion, orden.destino);
    const distanciaMetros = Math.round(distanciaRestanteKm * 1000);

    io.emit('gps:telemetry', {
      ordenId: orden.id,
      ubicacion: nuevaUbicacion,
      distanciaMetros,
      etaMinutos: Math.max(1, Math.ceil(distanciaRestanteKm * 3.5)),
    });

    // Evento ARRIVED: GPS del barbero está a < 50m del cliente (Sección 4)
    if (distanciaMetros <= 50 || paso >= totalPasos) {
      clearInterval(timer);
      intervalosTelemetria.delete(id);

      orden.estado = 'ARRIVED';
      orden.llegadoEn = new Date().toISOString();
      orden.ubicacionActualBarbero = { lat: destLat, lng: destLng };

      io.emit('order:updated', {
        ordenId: orden.id,
        estado: 'ARRIVED',
        orden,
        notificacionPush: {
          titulo: '¡Tu barbero ha llegado!',
          cuerpo: 'Tu barbero está en la puerta. Proporciónale tu PIN de 4 dígitos para comenzar.',
        },
      });
    }
  }, 3000); // 3000ms = 3s según la especificación

  intervalosTelemetria.set(id, timer);

  res.json(orden);
});

// 10. Forzar Arribo Manual (para pruebas inmediatas)
app.post('/api/orders/:id/arrived', (req, res) => {
  const { id } = req.params;
  const orden = ORDENES_DB.get(id);

  if (!orden) {
    return res.status(404).json({ error: 'Orden no encontrada' });
  }

  if (intervalosTelemetria.has(id)) {
    clearInterval(intervalosTelemetria.get(id)!);
    intervalosTelemetria.delete(id);
  }

  orden.estado = 'ARRIVED';
  orden.llegadoEn = new Date().toISOString();
  orden.ubicacionActualBarbero = { ...orden.destino };

  io.emit('order:updated', {
    ordenId: orden.id,
    estado: 'ARRIVED',
    orden,
    notificacionPush: {
      titulo: '¡Tu barbero ha llegado!',
      cuerpo: 'El barbero está a menos de 50m. Entrega el PIN de 4 dígitos para iniciar.',
    },
  });

  res.json(orden);
});

// 11. Validación de PIN de Seguridad (Estado -> IN_PROGRESS)
// Requisito Sección 4 & 7.2: Barbero ingresa PIN de 4 dígitos, servicio no inicia sin la clave
app.post('/api/orders/:id/verify-pin', (req, res) => {
  const { id } = req.params;
  const { pin } = req.body;
  const orden = ORDENES_DB.get(id);

  if (!orden) {
    return res.status(404).json({ error: 'Orden no encontrada' });
  }

  if (orden.pinVerificacion !== String(pin).trim()) {
    return res.status(400).json({
      exito: false,
      error: 'PIN de seguridad incorrecto. Solicita al cliente su clave de 4 dígitos en pantalla.',
    });
  }

  orden.estado = 'IN_PROGRESS';
  orden.iniciadoServicioEn = new Date().toISOString();

  io.emit('order:updated', {
    ordenId: orden.id,
    estado: 'IN_PROGRESS',
    orden,
    mensaje: 'PIN validado con éxito. Servicio y cronómetro iniciados.',
  });

  res.json({
    exito: true,
    mensaje: 'PIN verificado correctamente.',
    orden,
  });
});

// 12. Finalización y Split Payment (Estado -> COMPLETED)
// Requisito Sección 4 & 5.2: Split 80% Barbero, 20% BarberGo + Propinas
app.post('/api/orders/:id/complete', (req, res) => {
  const { id } = req.params;
  const { propina } = req.body;
  const orden = ORDENES_DB.get(id);

  if (!orden) {
    return res.status(404).json({ error: 'Orden no encontrada' });
  }

  const propinaMonto = Number(propina) || 0;
  orden.propina = propinaMonto;
  orden.estado = 'COMPLETED';
  orden.completadoEn = new Date().toISOString();

  // Acreditación instantánea a la Billetera Digital del Barbero (80% + Propina)
  if (orden.barberoId) {
    const barbero = BARBEROS_DB.find((b) => b.id === orden.barberoId);
    if (barbero) {
      const gananciaTotal = orden.gananciaBarbero + propinaMonto;
      barbero.saldoBilletera = Number((barbero.saldoBilletera + gananciaTotal).toFixed(2));

      // Registro contable de la transacción
      const txOrden: TransaccionBilletera = {
        id: `tx-${Date.now()}`,
        barberoId: barbero.id,
        tipo: 'SPLIT_ORDEN',
        monto: orden.gananciaBarbero,
        descripcion: `Pago Split (80%) - ${orden.servicioNombre} (#${orden.id.slice(-6)})`,
        fecha: 'Ahora mismo',
        estado: 'COMPLETADO',
      };
      HISTORIAL_TRANSACCIONES.unshift(txOrden);

      if (propinaMonto > 0) {
        const txPropina: TransaccionBilletera = {
          id: `tx-tip-${Date.now()}`,
          barberoId: barbero.id,
          tipo: 'PROPINA',
          monto: propinaMonto,
          descripcion: `Propina 100% directa del cliente`,
          fecha: 'Ahora mismo',
          estado: 'COMPLETADO',
        };
        HISTORIAL_TRANSACCIONES.unshift(txPropina);
      }
    }
  }

  io.emit('order:completed', {
    ordenId: orden.id,
    orden,
    resumenCobro: {
      precioTotal: orden.precioTotal,
      comisionPlataforma: orden.comisionPlataforma,
      gananciaNetaBarbero: orden.gananciaBarbero,
      propina: propinaMonto,
      totalDepositadoBarbero: orden.gananciaBarbero + propinaMonto,
    },
  });

  res.json({
    exito: true,
    orden,
  });
});

// 13. Protocolo de Seguridad: Botón de Pánico SOS En-App (Sección 7.2)
app.post('/api/orders/:id/sos', (req, res) => {
  const { id } = req.params;
  const { remitente, coordenadas } = req.body;
  const orden = ORDENES_DB.get(id);

  if (orden) {
    orden.alertaSOS = true;
  }

  const alertaPayload = {
    alertaId: `sos-${Date.now()}`,
    ordenId: id,
    remitente: remitente || 'CLIENTE',
    coordenadas: coordenadas || orden?.destino,
    timestamp: new Date().toISOString(),
    mensaje: '¡ALERTA SOS ACTIVADA! Envío de patrulla y telemetría en curso a Central 911 / BarberGo Safety.',
  };

  io.emit('safety:sos_alert', alertaPayload);

  res.json({
    exito: true,
    alerta: alertaPayload,
  });
});

// 14. Billetera Digital & Payouts (Sección 5.2)
app.get('/api/wallet/:barberId', (req, res) => {
  const { barberId } = req.params;
  const barbero = BARBEROS_DB.find((b) => b.id === barberId);

  if (!barbero) {
    return res.status(404).json({ error: 'Barbero no encontrado' });
  }

  const transacciones = HISTORIAL_TRANSACCIONES.filter((t) => t.barberoId === barberId);

  res.json({
    barberoId: barbero.id,
    nombre: barbero.nombre,
    saldoDisponible: barbero.saldoBilletera,
    moneda: 'USD',
    transacciones,
  });
});

app.post('/api/wallet/:barberId/withdraw', (req, res) => {
  const { barberId } = req.params;
  const { monto, cbuAlias } = req.body;
  const barbero = BARBEROS_DB.find((b) => b.id === barberId);

  if (!barbero) {
    return res.status(404).json({ error: 'Barbero no encontrado' });
  }

  const cantidadRetiro = Number(monto) || barbero.saldoBilletera;

  if (cantidadRetiro <= 0 || cantidadRetiro > barbero.saldoBilletera) {
    return res.status(400).json({ error: 'Monto a retirar inválido o saldo insuficiente' });
  }

  barbero.saldoBilletera = Number((barbero.saldoBilletera - cantidadRetiro).toFixed(2));

  const txRetiro: TransaccionBilletera = {
    id: `tx-ret-${Date.now()}`,
    barberoId: barbero.id,
    tipo: 'RETIRO_BANCARIO',
    monto: -cantidadRetiro,
    descripcion: `Retiro Inmediato a cuenta bancaria / CVU (${cbuAlias || 'barber.payout.mp'})`,
    fecha: 'Ahora mismo',
    estado: 'COMPLETADO',
  };

  HISTORIAL_TRANSACCIONES.unshift(txRetiro);

  res.json({
    exito: true,
    mensaje: `Retiro de $${cantidadRetiro} procesado con éxito.`,
    nuevoSaldo: barbero.saldoBilletera,
    transaccion: txRetiro,
  });
});

// Servir Frontend compilado (SPA) si la carpeta dist existe
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// ==========================================
// CONEXIÓN SOCKET.IO EN TIEMPO REAL
// ==========================================
io.on('connection', (socket) => {
  console.log(`[WebSocket] Nuevo cliente conectado: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[WebSocket] Cliente desconectado: ${socket.id}`);
  });
});

const PORT = 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 BarberGo Backend Engine activo en http://localhost:${PORT}`);
});
