// App Cliente - BarberGo Global v1.0 (iOS / Android Interface)
import React, { useState } from 'react';
import {
  Car,
  Store,
  Search,
  SlidersHorizontal,
  Star,
  Clock,
  Sparkles,
  Shield,
  CreditCard,
  MapPin,
  CheckCircle,
  AlertCircle,
  Flame,
  Phone,
  Navigation,
  KeyRound,
  Heart,
  ChevronRight,
  Receipt,
  ThumbsUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import {
  Barbero,
  EstiloIAAdjunto,
  Orden,
  ServicioCatalogo,
  SmartSlot,
  TipoServicio,
  UbicacionGeo,
} from '../types';
import { MapComponent } from './MapComponent';
import { AiStyleMatcherModal } from './AiStyleMatcherModal';
import { SmartSlotsBanner } from './SmartSlotsBanner';
import { SosModal } from './SosModal';
import { sounds } from '../utils/audio';

interface ClientAppProps {
  barberos: Barbero[];
  servicios: ServicioCatalogo[];
  smartSlots: SmartSlot[];
  ordenActiva: Orden | null;
  ubicacionCliente: UbicacionGeo;
  onCambiarUbicacion: (u: UbicacionGeo) => void;
  onCrearOrden: (datos: {
    servicioId: string;
    tipoServicio: TipoServicio;
    metodoPago: string;
    estiloIA?: EstiloIAAdjunto;
    barberoPreseleccionadoId?: string;
  }) => void;
  onCancelarOrden?: () => void;
  onEnviarPropina: (monto: number) => void;
  onActivarSos: () => void;
  onCerrarOrden?: () => void;
}

export const ClientApp: React.FC<ClientAppProps> = ({
  barberos,
  servicios,
  smartSlots,
  ordenActiva,
  ubicacionCliente,
  onCambiarUbicacion,
  onCrearOrden,
  onEnviarPropina,
  onActivarSos,
  onCerrarOrden,
}) => {
  // Estados de vista y filtros
  const [tipoServicio, setTipoServicio] = useState<TipoServicio>('HOME');
  const [servicioSeleccionado, setServicioSeleccionado] = useState<ServicioCatalogo>(
    servicios[0] || null
  );
  const [barberoSeleccionado, setBarberoSeleccionado] = useState<Barbero | null>(null);
  const [filtroCrueltyFree, setFiltroCrueltyFree] = useState(false);
  const [filtroEspecialidad, setFiltroEspecialidad] = useState<string>('TODAS');
  const [metodoPago, setMetodoPago] = useState<string>('MERCADOPAGO_SPLIT');
  const [estiloIA, setEstiloIA] = useState<EstiloIAAdjunto | undefined>(undefined);
  const [modalIAModalOpen, setModalIAModalOpen] = useState(false);
  const [modalSosOpen, setModalSosOpen] = useState(false);
  const [mostrarCheckout, setMostrarCheckout] = useState(false);
  const [calificacionDada, setCalificacionDada] = useState(5);
  const [propinaSeleccionada, setPropinaSeleccionada] = useState<number>(3.0);
  const [propinaEnviada, setPropinaEnviada] = useState(false);

  // Filtrado de barberos para la lista
  const barberosFiltrados = barberos.filter((b) => {
    if (tipoServicio === 'HOME' && !b.esProveedorDomicilio) return false;
    if (tipoServicio === 'SALON' && !b.esProveedorSalon) return false;
    if (filtroCrueltyFree && !b.esCrueltyFree) return false;
    if (
      filtroEspecialidad !== 'TODAS' &&
      !b.especialidades.some((e) => e.toLowerCase().includes(filtroEspecialidad.toLowerCase()))
    ) {
      return false;
    }
    return true;
  });

  const precioActual = servicioSeleccionado
    ? tipoServicio === 'HOME'
      ? servicioSeleccionado.precioDomicilio
      : servicioSeleccionado.precioSalon
    : 25.0;

  const handleConfirmarPedido = () => {
    if (!servicioSeleccionado) return;
    onCrearOrden({
      servicioId: servicioSeleccionado.id,
      tipoServicio,
      metodoPago,
      estiloIA,
      barberoPreseleccionadoId: barberoSeleccionado?.id,
    });
    setMostrarCheckout(false);
    sounds.playOrderAlert();
  };

  const handleSeleccionarSlot = (slot: SmartSlot) => {
    setTipoServicio('SALON');
    const barberoEncontrado = barberos.find((b) => b.id === slot.barberoId);
    if (barberoEncontrado) {
      setBarberoSeleccionado(barberoEncontrado);
    }
    setMostrarCheckout(true);
  };

  const handleFinalizarFeedback = () => {
    if (propinaSeleccionada > 0 && !propinaEnviada) {
      onEnviarPropina(propinaSeleccionada);
      setPropinaEnviada(true);
    } else {
      onCerrarOrden?.();
    }
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#E5A93C', '#10B981', '#3B82F6'],
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0c10] text-slate-100 overflow-hidden relative">
      {/* 1. Header con Selector de Modo Híbrido (Salón vs Domicilio) */}
      <div className="p-3.5 bg-[#12151c] border-b border-slate-800/80 sticky top-0 z-30 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center font-black text-black text-sm shadow">
              B
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-sm tracking-tight text-white">BarberGo</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-400 font-bold px-1.5 py-0.2 rounded border border-amber-500/30">
                  CLIENTE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 truncate max-w-[170px]">
                <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{ubicacionCliente.direccion || 'Palermo, CABA'}</span>
              </p>
            </div>
          </div>

          {/* Botón SOS de Seguridad */}
          <button
            onClick={() => setModalSosOpen(true)}
            className="px-2.5 py-1 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/50 rounded-full text-xs font-bold flex items-center gap-1 transition shadow"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>SOS</span>
          </button>
        </div>

        {/* Selector Toggle Híbrido: A Domicilio vs En Salón (Requisito 1.1) */}
        <div className="grid grid-cols-2 p-1 bg-slate-900 rounded-xl border border-slate-800">
          <button
            onClick={() => setTipoServicio('HOME')}
            className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tipoServicio === 'HOME'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>A Domicilio (Uber)</span>
          </button>
          <button
            onClick={() => setTipoServicio('SALON')}
            className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tipoServicio === 'SALON'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>En Salón (Reserva)</span>
          </button>
        </div>
      </div>

      {/* 2. Cuerpo Principal */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* CASO: ORDEN ACTIVA -> VISTA DE TELEMETRÍA Y TRACKING GPS EN VIVO */}
        {ordenActiva && ordenActiva.estado !== 'COMPLETED' ? (
          <div className="space-y-4 animate-in fade-in duration-300">
            {/* Banner de Estado de la Máquina de Estados */}
            <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-900 to-[#12151c] border border-amber-500/40 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      ordenActiva.estado === 'SEARCHING'
                        ? 'bg-amber-400 animate-ping'
                        : ordenActiva.estado === 'ON_THE_WAY'
                        ? 'bg-emerald-400 animate-pulse'
                        : 'bg-blue-400'
                    }`}
                  />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                    {ordenActiva.estado === 'SEARCHING' && 'Buscando Barbero por IR (Radio 5km)...'}
                    {ordenActiva.estado === 'ACCEPTED' && 'Barbero Asignado • Preautorizado'}
                    {ordenActiva.estado === 'ON_THE_WAY' && 'Barbero en Camino • Telemetría 3s'}
                    {ordenActiva.estado === 'ARRIVED' && '¡Barbero en la Puerta! (<50m)'}
                    {ordenActiva.estado === 'IN_PROGRESS' && 'Servicio en Proceso'}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  #{ordenActiva.id.slice(-6)}
                </span>
              </div>

              {/* Ficha del Barbero Asignado */}
              {ordenActiva.barbero && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <img
                      src={ordenActiva.barbero.foto}
                      alt={ordenActiva.barbero.nombre}
                      className="w-12 h-12 rounded-xl object-cover border border-amber-500/40"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {ordenActiva.barbero.nombre}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {ordenActiva.barbero.nombreNegocio}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-amber-400">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{ordenActiva.barbero.rating}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-300 font-mono">
                          {ordenActiva.tipoServicio === 'HOME' ? 'Moto / Maletín Pro' : 'Silla 1'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <a
                    href={`tel:${ordenActiva.barbero.telefono}`}
                    className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-amber-400 flex items-center justify-center transition border border-slate-700"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              )}

              {/* Código PIN de Seguridad de 4 Dígitos (Requisito Crítico Sección 4 & 7.2) */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-500/20 to-amber-500/10 border border-amber-500/50 text-center space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-300">
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  <span>PIN de Seguridad para Iniciar Servicio</span>
                </div>
                <div className="text-3xl font-black font-mono tracking-widest text-amber-400">
                  {ordenActiva.pinVerificacion}
                </div>
                <p className="text-[10px] text-slate-400">
                  Entrega este PIN al profesional al recibirlo. El servicio no iniciará sin esta clave.
                </p>
              </div>

              {/* Barra de Progreso de Estados */}
              <div className="grid grid-cols-4 gap-1.5 pt-1 text-[10px] text-center font-bold text-slate-400">
                <div
                  className={`py-1 rounded border ${
                    ['ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS'].includes(
                      ordenActiva.estado
                    )
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'border-slate-800'
                  }`}
                >
                  Aceptado
                </div>
                <div
                  className={`py-1 rounded border ${
                    ['ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS'].includes(ordenActiva.estado)
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'border-slate-800'
                  }`}
                >
                  En Camino
                </div>
                <div
                  className={`py-1 rounded border ${
                    ['ARRIVED', 'IN_PROGRESS'].includes(ordenActiva.estado)
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'border-slate-800'
                  }`}
                >
                  Arribó (&lt;50m)
                </div>
                <div
                  className={`py-1 rounded border ${
                    ordenActiva.estado === 'IN_PROGRESS'
                      ? 'bg-amber-500/30 border-amber-500 text-amber-300 animate-pulse'
                      : 'border-slate-800'
                  }`}
                >
                  En Corte
                </div>
              </div>
            </div>

            {/* Mapa con Telemetría en Vivo */}
            <MapComponent
              ubicacionCliente={ubicacionCliente}
              barberos={barberos}
              ordenActiva={ordenActiva}
              modoRadarActivo={ordenActiva.estado === 'SEARCHING'}
              altura="260px"
            />

            {/* Ficha AR Adjunta si se usó AI Style Matcher */}
            {ordenActiva.estiloIA && (
              <div className="p-3 bg-slate-900 rounded-xl border border-amber-500/30 flex items-center gap-3">
                <img
                  src={ordenActiva.estiloIA.imagenReferencia}
                  alt={ordenActiva.estiloIA.nombreEstilo}
                  className="w-12 h-12 rounded-lg object-cover border border-amber-400/40"
                />
                <div className="text-xs">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-bold text-white">Ficha 3D AI Adjunta</span>
                  </div>
                  <p className="text-slate-300 font-medium">
                    {ordenActiva.estiloIA.nombreEstilo}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {ordenActiva.estiloIA.tipoBarba}
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : ordenActiva && ordenActiva.estado === 'COMPLETED' ? (
          /* CASO: ORDEN COMPLETADA -> FACTURA SPLIT, PROPINAS Y CALIFICACIÓN */
          <div className="p-5 rounded-2xl bg-[#12151c] border border-emerald-500/40 shadow-2xl space-y-4 animate-in zoom-in-95 duration-300 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">¡Servicio Completado!</h3>
              <p className="text-xs text-slate-400">
                Pago procesado mediante Split Payment automático BarberGo
              </p>
            </div>

            {/* Recibo digital */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-slate-400">Servicio Realizado:</span>
                <span className="font-bold text-white">{ordenActiva.servicioNombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Profesional:</span>
                <span className="font-bold text-amber-400">
                  {ordenActiva.barbero?.nombreNegocio}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Monto del Servicio:</span>
                <span className="font-mono text-white">${ordenActiva.precioTotal}</span>
              </div>
              {propinaEnviada && (
                <div className="flex justify-between text-emerald-400">
                  <span>Propina Directa (100% Barbero):</span>
                  <span className="font-mono font-bold">+${propinaSeleccionada}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm">
                <span>Total Facturado:</span>
                <span className="font-mono text-amber-400">
                  ${(ordenActiva.precioTotal + (propinaEnviada ? propinaSeleccionada : 0)).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Selector de Propinas */}
            {!propinaEnviada && (
              <div className="space-y-2">
                <span className="text-xs text-slate-300 font-semibold">
                  Añadir propina al barbero (100% directa)
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[2.0, 3.0, 5.0, 10.0].map((monto) => (
                    <button
                      key={monto}
                      onClick={() => setPropinaSeleccionada(monto)}
                      className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                        propinaSeleccionada === monto
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      +${monto}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Calificación */}
            <div className="space-y-1.5 pt-1">
              <span className="text-xs text-slate-400">Califica la experiencia</span>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setCalificacionDada(star)}
                    className="p-1 text-amber-400 hover:scale-125 transition"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= calificacionDada ? 'fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleFinalizarFeedback}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition transform active:scale-95"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>{propinaEnviada ? 'Finalizar Reseña & Volver' : 'Confirmar & Enviar Propina'}</span>
            </button>

            {onCerrarOrden && (
              <button
                onClick={onCerrarOrden}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl border border-slate-800 transition"
              >
                Hacer Otra Reserva / Volver al Mapa
              </button>
            )}
          </div>
        ) : (
          /* CASO NORMAL: PANTALLA PRINCIPAL DE BÚSQUEDA Y SELECCIÓN */
          <>
            {/* Banner Smart Slots si está en modo Salón */}
            {tipoServicio === 'SALON' && (
              <SmartSlotsBanner
                slots={smartSlots}
                onSeleccionarSlot={handleSeleccionarSlot}
              />
            )}

            {/* Radar Geoespacial / Mapa Interactivo */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-amber-400" />
                  <span>Radar Geoespacial BarberGo</span>
                </span>
                <span className="text-[10px] text-amber-400 font-mono">
                  {barberosFiltrados.length} activos cerca
                </span>
              </div>
              <MapComponent
                ubicacionCliente={ubicacionCliente}
                barberos={barberosFiltrados}
                onCambiarUbicacionCliente={onCambiarUbicacion}
                modoRadarActivo={true}
                altura="200px"
              />
            </div>

            {/* Acceso a AI Barber Style Matcher (AR + IA) */}
            <div
              onClick={() => setModalIAModalOpen(true)}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-slate-900 border border-amber-500/40 shadow-lg flex items-center justify-between cursor-pointer hover:border-amber-400 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400 group-hover:scale-110 transition">
                  <Sparkles className="w-5 h-5 animate-spin-slow" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-extrabold text-white">
                      AI Barber Style Matcher
                    </h4>
                    <span className="bg-amber-400 text-black text-[9px] font-black px-1.5 py-0.2 rounded uppercase">
                      IA
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    {estiloIA
                      ? `Estilo seleccionado: ${estiloIA.nombreEstilo}`
                      : 'Pruébate cortes en 3D antes de ordenar'}
                  </p>
                </div>
              </div>
              <div className="w-7 h-7 rounded-full bg-slate-800 text-amber-400 flex items-center justify-center">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Filtros Avanzados (Precio, Cruelty-Free, Especialidad) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setFiltroCrueltyFree(!filtroCrueltyFree)}
                className={`px-3 py-1.5 rounded-full border whitespace-nowrap flex items-center gap-1.5 transition ${
                  filtroCrueltyFree
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <Heart className="w-3 h-3 text-emerald-400" />
                <span>Vegano / Cruelty-Free</span>
              </button>

              {['TODAS', 'Fade', 'Barba', 'Tijera'].map((esp) => (
                <button
                  key={esp}
                  onClick={() => setFiltroEspecialidad(esp)}
                  className={`px-3 py-1.5 rounded-full border whitespace-nowrap transition ${
                    filtroEspecialidad === esp
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {esp}
                </button>
              ))}
            </div>

            {/* Selector de Servicios */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Selecciona tu Servicio
              </span>
              <div className="space-y-2">
                {servicios.map((srv) => {
                  const esSeleccionado = servicioSeleccionado?.id === srv.id;
                  const precio =
                    tipoServicio === 'HOME' ? srv.precioDomicilio : srv.precioSalon;

                  return (
                    <div
                      key={srv.id}
                      onClick={() => setServicioSeleccionado(srv)}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        esSeleccionado
                          ? 'border-amber-400 bg-amber-500/10 shadow-md ring-1 ring-amber-400/40'
                          : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-bold text-white">{srv.nombre}</h5>
                          {srv.esCrueltyFree && (
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/40">
                              Vegano
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1">
                          {srv.descripcion}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-400" />
                            {srv.duracionMinutos} min
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-extrabold text-amber-400 font-mono">
                          ${precio}
                        </span>
                        <p className="text-[9px] text-slate-500">
                          {tipoServicio === 'HOME' ? 'Domicilio' : 'En Salón'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Listado de Barberos Cercanos con Score IR */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Profesionales Disponibles (Algoritmo IR)
                </span>
                <span className="text-[10px] text-slate-500">
                  Despacho inteligente
                </span>
              </div>

              <div className="space-y-2">
                {barberosFiltrados.map((b) => {
                  const esElegido = barberoSeleccionado?.id === b.id;
                  return (
                    <div
                      key={b.id}
                      onClick={() => setBarberoSeleccionado(esElegido ? null : b)}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        esElegido
                          ? 'border-amber-400 bg-amber-500/10 ring-1 ring-amber-400'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={b.foto}
                            alt={b.nombre}
                            className="w-11 h-11 rounded-xl object-cover border border-slate-700"
                          />
                          <div
                            className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border border-slate-950 ${
                              b.estaOnline ? 'bg-emerald-500' : 'bg-slate-500'
                            }`}
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <h5 className="text-xs font-bold text-white">{b.nombre}</h5>
                            {b.kycVerificado && (
                              <span className="text-[9px] text-blue-400 font-bold" title="KYC Verificado">
                                ✓
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400">{b.nombreNegocio}</p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                            <span className="flex items-center gap-0.5 text-amber-400 font-bold">
                              <Star className="w-3 h-3 fill-amber-400" />
                              {b.rating}
                            </span>
                            <span>•</span>
                            <span>ETA ~{b.tiempoEstimadoLlegadaMin} min</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        {b.desgloseIR && (
                          <div className="bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-amber-500/30">
                            IR: {(b.desgloseIR.scoreTotal * 100).toFixed(0)}%
                          </div>
                        )}
                        <span className="text-[10px] text-slate-400 block mt-1">
                          {b.distanciaKm ? `${b.distanciaKm} km` : 'En zona'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* 3. Footer de Checkout / Solicitar Servicio */}
      {!ordenActiva && (
        <div className="p-3 bg-[#12151c] border-t border-slate-800 sticky bottom-0 z-30">
          <div className="flex items-center justify-between mb-2 text-xs">
            <span className="text-slate-400">Total Estimado ({tipoServicio === 'HOME' ? 'Domicilio' : 'Salón'}):</span>
            <span className="text-base font-extrabold text-amber-400 font-mono">
              ${precioActual.toFixed(2)}
            </span>
          </div>

          <button
            onClick={() => setMostrarCheckout(true)}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 uppercase tracking-wider transition transform active:scale-95"
          >
            <Car className="w-4 h-4" />
            <span>
              {tipoServicio === 'HOME'
                ? 'SOLICITAR BARBERO ON-DEMAND (IR ENGINE)'
                : 'RESERVAR TURNO EN SALÓN'}
            </span>
          </button>
        </div>
      )}

      {/* MODAL DE CHECKOUT Y SPLIT PAYMENT */}
      {mostrarCheckout && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#12151c] border border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-400" />
                <span>Confirmar Orden BarberGo</span>
              </h3>
              <button
                onClick={() => setMostrarCheckout(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {/* Resumen */}
            <div className="space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Servicio:</span>
                <span className="font-bold text-white">{servicioSeleccionado?.nombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Modalidad:</span>
                <span className="font-bold text-amber-400">
                  {tipoServicio === 'HOME' ? '🚗 A Domicilio (Uber-Style)' : '🏬 En Salón'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Dirección:</span>
                <span className="text-slate-200 truncate max-w-[180px]">
                  {ubicacionCliente.direccion}
                </span>
              </div>
              {estiloIA && (
                <div className="flex justify-between text-amber-300">
                  <span>Ficha AR AI:</span>
                  <span className="font-bold">{estiloIA.nombreEstilo}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm">
                <span>Total a Pagar:</span>
                <span className="font-mono text-amber-400">${precioActual.toFixed(2)}</span>
              </div>
            </div>

            {/* Selector de Pago */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-semibold">
                Método de Pago (Split Automatizado):
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'MERCADOPAGO_SPLIT', label: 'Split MP / Stripe', desc: '80% Barbero / 20% App' },
                  { id: 'TARJETA', label: 'Tarjeta Crédito', desc: 'Preautorización' },
                  { id: 'EFECTIVO', label: 'Efectivo', desc: 'Al finalizar' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMetodoPago(m.id)}
                    className={`p-2 rounded-xl border text-left transition ${
                      metodoPago === m.id
                        ? 'border-amber-400 bg-amber-500/20 text-white font-bold'
                        : 'border-slate-800 bg-slate-900 text-slate-400'
                    }`}
                  >
                    <p className="text-[11px] font-bold">{m.label}</p>
                    <p className="text-[9px] text-slate-500">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Botón de Confirmación */}
            <button
              onClick={handleConfirmarPedido}
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-black text-xs rounded-xl shadow-lg uppercase tracking-wider transition transform active:scale-95"
            >
              CONFIRMAR Y DESPACHAR VÍA IR
            </button>
          </div>
        </div>
      )}

      {/* Modal I+D AI Barber Style Matcher */}
      <AiStyleMatcherModal
        isOpen={modalIAModalOpen}
        onClose={() => setModalIAModalOpen(false)}
        onAplicarEstilo={(estilo) => setEstiloIA(estilo)}
        estiloActual={estiloIA}
      />

      {/* Modal Botón SOS */}
      <SosModal
        isOpen={modalSosOpen}
        onClose={() => setModalSosOpen(false)}
        onConfirmarSos={onActivarSos}
        ordenId={ordenActiva?.id}
        direccionActual={ubicacionCliente.direccion}
      />
    </div>
  );
};
