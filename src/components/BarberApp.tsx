// App Profesional / Barbería - BarberGo Global v1.0
import React, { useState, useEffect } from 'react';
import {
  Power,
  Navigation,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  Clock,
  ArrowUpRight,
  Sparkles,
  Phone,
  Shield,
  Zap,
  MapPin,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

import { Barbero, Orden, SmartSlot, TransaccionBilletera } from '../types';
import { sounds } from '../utils/audio';

interface BarberAppProps {
  barbero: Barbero;
  ordenActiva: Orden | null;
  onToggleOnline: () => void;
  onAceptarOrden: (ordenId: string) => void;
  onIniciarViaje: (ordenId: string) => void;
  onMarcarLlegada: (ordenId: string) => void;
  onVerificarPin: (ordenId: string, pin: string) => Promise<boolean>;
  onFinalizarOrden: (ordenId: string) => void;
  onCrearSmartSlot: (barberoId: string, hora: string, desc: number) => void;
  onRetirarBilletera: (monto: number) => void;
}

export const BarberApp: React.FC<BarberAppProps> = ({
  barbero,
  ordenActiva,
  onToggleOnline,
  onAceptarOrden,
  onIniciarViaje,
  onMarcarLlegada,
  onVerificarPin,
  onFinalizarOrden,
  onCrearSmartSlot,
  onRetirarBilletera,
}) => {
  // Pestañas activas del barbero: 'RADAR' | 'AGENDA' | 'BILLETERA'
  const [tabActiva, setTabActiva] = useState<'RADAR' | 'AGENDA' | 'BILLETERA'>('RADAR');

  // Cuenta regresiva de 30s para viajes entrantes
  const [tiempoRestanteViaje, setTiempoRestanteViaje] = useState(30);

  // Teclado PIN de 4 dígitos
  const [pinIngresado, setPinIngresado] = useState('');
  const [errorPin, setErrorPin] = useState<string | null>(null);
  const [validandoPin, setValidandoPin] = useState(false);

  // Cronómetro del servicio en progreso
  const [segundosServicio, setSegundosServicio] = useState(0);

  // Modal retiro billetera
  const [modalRetiroOpen, setModalRetiroOpen] = useState(false);
  const [montoRetiro, setMontoRetiro] = useState(100);

  // Intervalo de cuenta regresiva de 30 segundos si hay orden en SEARCHING
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (ordenActiva && ordenActiva.estado === 'SEARCHING') {
      setTiempoRestanteViaje(30);
      sounds.playOrderAlert();
      interval = setInterval(() => {
        setTiempoRestanteViaje((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [ordenActiva?.estado]);

  // Cronómetro de corte cuando pasa a IN_PROGRESS
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (ordenActiva && ordenActiva.estado === 'IN_PROGRESS') {
      timer = setInterval(() => {
        setSegundosServicio((s) => s + 1);
      }, 1000);
    } else {
      setSegundosServicio(0);
    }
    return () => clearInterval(timer);
  }, [ordenActiva?.estado]);

  // Manejador del teclado numérico para el PIN
  const handleTipearPin = (num: string) => {
    if (pinIngresado.length < 4) {
      const nuevo = pinIngresado + num;
      setPinIngresado(nuevo);
      setErrorPin(null);
    }
  };

  const handleBorrarPin = () => {
    setPinIngresado(pinIngresado.slice(0, -1));
  };

  const handleValidarPin = async () => {
    if (!ordenActiva || pinIngresado.length !== 4) return;
    setValidandoPin(true);
    setErrorPin(null);
    const ok = await onVerificarPin(ordenActiva.id, pinIngresado);
    setValidandoPin(false);
    if (!ok) {
      setErrorPin('PIN incorrecto. Pide al cliente su código en pantalla.');
      setPinIngresado('');
    } else {
      setPinIngresado('');
    }
  };

  const formatoMinSeg = (seg: number) => {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0c10] text-slate-100 overflow-hidden relative">
      {/* 1. Header Profesional & Switch Online / Offline (Requisito 1.2) */}
      <div className="p-3.5 bg-[#12151c] border-b border-slate-800/80 sticky top-0 z-30 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <img
                src={barbero.foto}
                alt={barbero.nombre}
                className="w-9 h-9 rounded-xl object-cover border border-amber-500/40"
              />
              <div
                className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border border-slate-950 ${
                  barbero.estaOnline ? 'bg-emerald-500' : 'bg-slate-500'
                }`}
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-white">{barbero.nombreNegocio}</span>
                <span className="text-[10px] bg-blue-500/20 text-blue-400 font-bold px-1.5 py-0.2 rounded border border-blue-500/30">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <span>Saldo Billetera:</span>
                <span className="text-emerald-400 font-bold font-mono">
                  ${barbero.saldoBilletera.toFixed(2)}
                </span>
              </p>
            </div>
          </div>

          {/* Switch Online / Offline */}
          <button
            onClick={onToggleOnline}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition shadow ${
              barbero.estaOnline
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30'
                : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-white'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{barbero.estaOnline ? 'ONLINE' : 'OFFLINE'}</span>
          </button>
        </div>

        {/* Barra de Pestañas Pro: RADAR | AGENDA & SILLAS | BILLETERA */}
        <div className="grid grid-cols-3 p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setTabActiva('RADAR')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
              tabActiva === 'RADAR'
                ? 'bg-amber-500 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Radar GPS</span>
          </button>
          <button
            onClick={() => setTabActiva('AGENDA')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
              tabActiva === 'AGENDA'
                ? 'bg-amber-500 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Sillas & Slots</span>
          </button>
          <button
            onClick={() => setTabActiva('BILLETERA')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
              tabActiva === 'BILLETERA'
                ? 'bg-amber-500 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Billetera</span>
          </button>
        </div>
      </div>

      {/* 2. Cuerpo Principal */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* PESTAÑA 1: RADAR / VIAJES ENTRANTES / GESTIÓN DE ORDEN ACTIVA */}
        {tabActiva === 'RADAR' && (
          <div className="space-y-4">
            {/* ALERTA DE NUEVO VIAJE ENTRANTE TIPO UBER (COUNTDOWN 30S + DESGLOSE IR) */}
            {ordenActiva && ordenActiva.estado === 'SEARCHING' && (
              <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-950/60 via-slate-900 to-[#12151c] border-2 border-amber-500 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping"></span>
                    <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                      ¡NUEVA SOLICITUD A DOMICILIO!
                    </span>
                  </div>
                  {/* Countdown 30s */}
                  <div className="px-2.5 py-1 rounded-full bg-amber-500 text-black font-black text-xs font-mono">
                    {tiempoRestanteViaje}s
                  </div>
                </div>

                {/* Resumen del Pedido */}
                <div className="space-y-1.5 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Cliente:</span>
                    <span className="font-bold text-white">{ordenActiva.clienteNombre}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Servicio:</span>
                    <span className="font-bold text-amber-400">{ordenActiva.servicioNombre}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Destino:</span>
                    <span className="text-slate-200 truncate max-w-[180px]">
                      {ordenActiva.destino.direccion}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm">
                    <span>Ganancia Neta (80% Split):</span>
                    <span className="font-mono text-emerald-400">
                      ${ordenActiva.gananciaBarbero.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* DESGLOSE MATEMÁTICO DEL ÍNDICE DE RELEVANCIA (IR) - SECCIÓN 3 */}
                {ordenActiva.desgloseIR && (
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-amber-500/30 text-[11px] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Algoritmo IR (Índice de Relevancia)</span>
                      </span>
                      <span className="font-mono font-black text-xs text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded">
                        Score: {(ordenActiva.desgloseIR.scoreTotal * 100).toFixed(1)}%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-300">
                      <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                        <span className="text-slate-500">Distancia (35%):</span>
                        <p className="font-mono font-bold text-amber-300">
                          {ordenActiva.desgloseIR.distanciaKm} km ({(ordenActiva.desgloseIR.sDist * 100).toFixed(0)}%)
                        </p>
                      </div>
                      <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                        <span className="text-slate-500">Precio (20%):</span>
                        <p className="font-mono font-bold text-emerald-300">
                          Competitivo ({(ordenActiva.desgloseIR.sPrecio * 100).toFixed(0)}%)
                        </p>
                      </div>
                      <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                        <span className="text-slate-500">Rating (25%):</span>
                        <p className="font-mono font-bold text-yellow-300">
                          ★ 4.95 ({(ordenActiva.desgloseIR.sRating * 100).toFixed(0)}%)
                        </p>
                      </div>
                      <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                        <span className="text-slate-500">No-Cancel (10%):</span>
                        <p className="font-mono font-bold text-blue-300">
                          98% cumplido ({(ordenActiva.desgloseIR.sCancel * 100).toFixed(0)}%)
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Ficha AI Style Matcher adjunta si existe */}
                {ordenActiva.estiloIA && (
                  <div className="p-2.5 bg-slate-900 rounded-xl border border-purple-500/30 flex items-center gap-3">
                    <img
                      src={ordenActiva.estiloIA.imagenReferencia}
                      alt={ordenActiva.estiloIA.nombreEstilo}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div className="text-[11px]">
                      <span className="text-purple-400 font-bold flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Ficha Técnica 3D del Cliente
                      </span>
                      <p className="text-white font-medium">{ordenActiva.estiloIA.nombreEstilo}</p>
                    </div>
                  </div>
                )}

                {/* Botón Aceptar Solicitud */}
                <button
                  onClick={() => onAceptarOrden(ordenActiva.id)}
                  className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-black text-xs rounded-xl shadow-lg uppercase tracking-wider flex items-center justify-center gap-2 transition transform active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ACEPTAR VIAJE AHORA</span>
                </button>
              </div>
            )}

            {/* CASO: ORDEN ACEPTADA O EN RUTA (GESTIÓN DE NAVEGACIÓN Y ARRIBO) */}
            {ordenActiva && ['ACCEPTED', 'ON_THE_WAY', 'ARRIVED'].includes(ordenActiva.estado) && (
              <div className="p-4 rounded-2xl bg-[#12151c] border border-slate-800 shadow-xl space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono font-bold text-amber-400">
                    ESTADO: {ordenActiva.estado}
                  </span>
                  <span className="text-xs text-slate-400">
                    Orden #{ordenActiva.id.slice(-6)}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <h4 className="font-bold text-white text-sm">
                    {ordenActiva.clienteNombre}
                  </h4>
                  <p className="text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{ordenActiva.destino.direccion}</span>
                  </p>
                  <p className="text-slate-400 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{ordenActiva.clienteTelefono}</span>
                  </p>
                </div>

                {/* Botones según estado */}
                {ordenActiva.estado === 'ACCEPTED' && (
                  <button
                    onClick={() => onIniciarViaje(ordenActiva.id)}
                    className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 uppercase tracking-wider transition"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>INICIAR VIAJE (STREAMING GPS 3s)</span>
                  </button>
                )}

                {ordenActiva.estado === 'ON_THE_WAY' && (
                  <div className="space-y-2">
                    <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                      <span>Transmitiendo GPS en vivo hacia el cliente cada 3s...</span>
                    </div>

                    <button
                      onClick={() => onMarcarLlegada(ordenActiva.id)}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2 transition"
                    >
                      <span>MARCAR LLEGADA INMEDIATA (&lt; 50 METROS)</span>
                    </button>
                  </div>
                )}

                {/* ESTADO ARRIVED -> TECLADO PIN DE 4 DÍGITOS OBLIGATORIO (SECCIÓN 4 & 7.2) */}
                {ordenActiva.estado === 'ARRIVED' && (
                  <div className="space-y-3 p-3.5 bg-slate-950 rounded-xl border border-amber-500/40">
                    <div className="text-center">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                        Validación Obligatoria de Seguridad
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Ingresa el PIN de 4 dígitos que te proporcionará el cliente
                      </p>
                    </div>

                    {/* Display del PIN */}
                    <div className="flex justify-center gap-2">
                      {[0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className="w-10 h-12 rounded-xl bg-slate-900 border-2 border-slate-700 flex items-center justify-center text-xl font-bold font-mono text-white"
                        >
                          {pinIngresado[idx] || '•'}
                        </div>
                      ))}
                    </div>

                    {errorPin && (
                      <p className="text-[11px] text-red-400 text-center font-semibold">
                        {errorPin}
                      </p>
                    )}

                    {/* Teclado Numérico */}
                    <div className="grid grid-cols-3 gap-1.5 max-w-[200px] mx-auto text-sm font-bold">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'].map(
                        (tecla) => (
                          <button
                            key={tecla}
                            onClick={() => {
                              if (tecla === 'C') handleBorrarPin();
                              else if (tecla === '✓') handleValidarPin();
                              else handleTipearPin(tecla);
                            }}
                            className={`py-2 rounded-lg border transition ${
                              tecla === '✓'
                                ? 'bg-emerald-600 border-emerald-500 text-white'
                                : tecla === 'C'
                                ? 'bg-red-950/60 border-red-800 text-red-400'
                                : 'bg-slate-900 border-slate-800 text-white hover:border-slate-600'
                            }`}
                          >
                            {tecla}
                          </button>
                        )
                      )}
                    </div>

                    <button
                      onClick={handleValidarPin}
                      disabled={pinIngresado.length !== 4 || validandoPin}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow disabled:opacity-50 transition"
                    >
                      {validandoPin ? 'Validando...' : 'Desbloquear Servicio e Iniciar'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CASO: ORDEN IN_PROGRESS (SERVICIO EN CURSO CON CRONÓMETRO) */}
            {ordenActiva && ordenActiva.estado === 'IN_PROGRESS' && (
              <div className="p-5 rounded-2xl bg-[#12151c] border border-amber-500/50 shadow-2xl text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center mx-auto text-amber-400 animate-pulse">
                  <Clock className="w-6 h-6" />
                </div>

                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Servicio en Curso
                  </span>
                  <div className="text-4xl font-black font-mono text-white mt-1">
                    {formatoMinSeg(segundosServicio)}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {ordenActiva.servicioNombre} • {ordenActiva.clienteNombre}
                  </p>
                </div>

                {/* Botón Finalizar y Ejecutar Split Payment */}
                <button
                  onClick={() => onFinalizarOrden(ordenActiva.id)}
                  className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-black font-black text-xs rounded-xl shadow-lg uppercase tracking-wider transition transform active:scale-95"
                >
                  FINALIZAR CORTE & CAPTURAR PAGO (SPLIT 80/20)
                </button>
              </div>
            )}

            {/* SI NO HAY VIAJE ACTIVO */}
            {(!ordenActiva || ordenActiva.estado === 'COMPLETED') && (
              <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-slate-400">
                  <Navigation className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Radar en Espera</h4>
                  <p className="text-xs text-slate-400 max-w-[240px] mx-auto mt-1">
                    {barbero.estaOnline
                      ? 'Estás ONLINE. El motor de despacho te asignará pedidos a domicilio en un radio de 5km según tu IR.'
                      : 'Estás OFFLINE. Activa el switch superior para recibir solicitudes.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PESTAÑA 2: GESTOR DE AGENDA Y SMART SLOTS (-30% FLASH SALES) */}
        {tabActiva === 'AGENDA' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#12151c] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>Lanzador de Smart Slots</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Llena huecos cancelados lanzando una "Flash Sale" con -30% a clientes cercanos
                  </p>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Local / Salón:</span>
                  <span className="font-bold text-white">
                    {barbero.direccionSalon || 'Honduras 4912, Palermo'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Descuento Algorítmico:</span>
                  <span className="font-bold text-amber-400">-30% Flash</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Horario de Oferta:</span>
                  <span className="font-mono text-emerald-400">Próximos 45 minutos</span>
                </div>
              </div>

              <button
                onClick={() => onCrearSmartSlot(barbero.id, 'En 45 minutos', 30)}
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold text-xs rounded-xl shadow transition"
              >
                PUBLICAR OFERTA FLASH EN SILLA LIBRE (-30%)
              </button>
            </div>
          </div>
        )}

        {/* PESTAÑA 3: BILLETERA DIGITAL & SPLIT PAYMENT (SECCIÓN 5) */}
        {tabActiva === 'BILLETERA' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-[#12151c] border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Billetera Digital BarberGo
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Split 80/20 Activo
                </span>
              </div>

              <div>
                <span className="text-3xl font-black font-mono text-white">
                  ${barbero.saldoBilletera.toFixed(2)}
                </span>
                <p className="text-xs text-slate-400 mt-0.5">Saldo disponible para retiro inmediato</p>
              </div>

              <button
                onClick={() => setModalRetiroOpen(true)}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Retirar Fondos Inmediatos (Payout)</span>
              </button>
            </div>

            {/* Desglose del Modelo de Split */}
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs space-y-1.5">
              <span className="font-bold text-slate-300">Reglas de Monetización BarberGo:</span>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Servicio a Domicilio:</span>
                <span className="text-emerald-400 font-bold">80% Barbero / 20% Plataforma</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Servicio en Salón Físico:</span>
                <span className="text-emerald-400 font-bold">90% Salón / 10% Plataforma</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Propinas Digitales:</span>
                <span className="text-emerald-400 font-bold">100% Barbero (0% fee)</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Retiro Billetera */}
      {modalRetiroOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#12151c] border border-slate-800 w-full max-w-sm rounded-2xl p-5 space-y-4 shadow-2xl">
            <h3 className="font-bold text-sm text-white">Retiro Inmediato de Fondos</h3>
            <div className="space-y-1 text-xs">
              <span className="text-slate-400">Monto a Retirar:</span>
              <input
                type="number"
                value={montoRetiro}
                onChange={(e) => setMontoRetiro(Number(e.target.value))}
                max={barbero.saldoBilletera}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-lg font-bold"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setModalRetiroOpen(false)}
                className="w-1/2 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onRetirarBilletera(montoRetiro);
                  setModalRetiroOpen(false);
                  sounds.playCashSuccess();
                }}
                className="w-1/2 py-2 bg-emerald-500 text-black font-extrabold text-xs rounded-xl"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
