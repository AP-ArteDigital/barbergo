// Aplicación Principal BarberGo Global v1.0
import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Columns,
  User,
  Scissors,
  RotateCcw,
  Terminal,
  Activity,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { Barbero, Orden, ServicioCatalogo, SmartSlot, TipoServicio, UbicacionGeo } from './types';
import { api, socket } from './services/api';
import { ClientApp } from './components/ClientApp';
import { BarberApp } from './components/BarberApp';
import { TechArchitecturePanel } from './components/TechArchitecturePanel';
import { sounds } from './utils/audio';

export const App: React.FC = () => {
  // Datos principales
  const [barberos, setBarberos] = useState<Barbero[]>([]);
  const [servicios, setServicios] = useState<ServicioCatalogo[]>([]);
  const [smartSlots, setSmartSlots] = useState<SmartSlot[]>([]);
  const [ordenActiva, setOrdenActiva] = useState<Orden | null>(null);

  // Ubicación del cliente (por defecto en zona céntrica)
  const [ubicacionCliente, setUbicacionCliente] = useState<UbicacionGeo>({
    lat: -34.5885,
    lng: -58.4284,
    direccion: 'Av. Santa Fe 3400, Palermo',
  });

  // Selector de Vista: 'DUAL' | 'CLIENTE' | 'BARBERO'
  const [modoVista, setModoVista] = useState<'DUAL' | 'CLIENTE' | 'BARBERO'>('DUAL');
  const [mostrarPanelTecnico, setMostrarPanelTecnico] = useState(true);
  const [alertaSosActiva, setAlertaSosActiva] = useState<any | null>(null);

  // Carga inicial de datos
  const cargarDatos = async () => {
    try {
      const [barberosData, serviciosData, slotsData, ordenesData] = await Promise.all([
        api.getBarbers({ lat: ubicacionCliente.lat, lng: ubicacionCliente.lng }),
        api.getCatalog(),
        api.getSmartSlots(),
        api.getActiveOrders(),
      ]);

      setBarberos(barberosData.resultados || []);
      setServicios(serviciosData || []);
      setSmartSlots(slotsData || []);
      if (ordenesData && ordenesData.length > 0) {
        setOrdenActiva(ordenesData[0]);
      }
    } catch (err) {
      console.error('Error al sincronizar datos:', err);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [ubicacionCliente.lat, ubicacionCliente.lng]);

  // Suscripción a Eventos WebSocket en Tiempo Real
  useEffect(() => {
    // 1. Nueva Orden Despachada (Broadcast IR)
    socket.on('order:new_dispatch', (data) => {
      setOrdenActiva(data.orden);
      sounds.playOrderAlert();
    });

    // 2. Orden Actualizada (Aceptada, En Camino, Arribada, En Servicio)
    socket.on('order:updated', (data) => {
      setOrdenActiva(data.orden);
      if (data.estado === 'ARRIVED') {
        sounds.playArrivedAlert();
      }
    });

    // 3. Telemetría GPS en Vivo (cada 3 segundos)
    socket.on('gps:telemetry', (data) => {
      setOrdenActiva((prev) => {
        if (!prev || prev.id !== data.ordenId) return prev;
        return {
          ...prev,
          ubicacionActualBarbero: data.ubicacion,
        };
      });
    });

    // 4. Orden Finalizada (Split Capturado)
    socket.on('order:completed', (data) => {
      setOrdenActiva(data.orden);
      sounds.playCashSuccess();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E5A93C', '#10B981', '#3B82F6'],
      });
      // Recargar barberos para actualizar saldos de billetera
      cargarDatos();
    });

    // 5. Alerta SOS de Emergencia
    socket.on('safety:sos_alert', (alerta) => {
      setAlertaSosActiva(alerta);
      sounds.playSosSiren();
    });

    // 6. Nuevo Smart Slot creado
    socket.on('smart_slot:created', (nuevoSlot) => {
      setSmartSlots((prev) => [nuevoSlot, ...prev]);
    });

    // 7. Cambio de estado online del barbero
    socket.on('barber:status_changed', (info) => {
      setBarberos((prev) =>
        prev.map((b) => (b.id === info.barberoId ? { ...b, estaOnline: info.estaOnline } : b))
      );
    });

    return () => {
      socket.off('order:new_dispatch');
      socket.off('order:updated');
      socket.off('gps:telemetry');
      socket.off('order:completed');
      socket.off('safety:sos_alert');
      socket.off('smart_slot:created');
      socket.off('barber:status_changed');
    };
  }, []);

  // Handlers para el Cliente
  const handleCrearOrdenCliente = async (datos: {
    servicioId: string;
    tipoServicio: TipoServicio;
    metodoPago: string;
    estiloIA?: any;
    barberoPreseleccionadoId?: string;
  }) => {
    try {
      const nuevaOrden = await api.createOrder({
        clienteNombre: 'Carlos Mendoza (Cliente)',
        clienteTelefono: '+54 9 11 4455-6677',
        servicioId: datos.servicioId,
        tipoServicio: datos.tipoServicio,
        destino: ubicacionCliente,
        metodoPago: datos.metodoPago,
        estiloIA: datos.estiloIA,
        barberoPreseleccionadoId: datos.barberoPreseleccionadoId,
      });
      setOrdenActiva(nuevaOrden);
    } catch (err) {
      console.error('Error al crear orden:', err);
    }
  };

  const handleEnviarPropina = async (monto: number) => {
    if (!ordenActiva) return;
    try {
      await api.completeOrder(ordenActiva.id, monto);
    } catch (err) {
      console.error('Error al enviar propina:', err);
    }
  };

  const handleActivarSos = async () => {
    if (!ordenActiva) return;
    try {
      await api.triggerSos(ordenActiva.id, 'CLIENTE', ubicacionCliente);
    } catch (err) {
      console.error('Error al activar SOS:', err);
    }
  };

  // Handlers para el Barbero
  const barberoPrincipal = barberos[0] || {
    id: 'barber-1',
    userId: 'usr-b-1',
    nombre: 'Mateo "FadeMaster" Silva',
    nombreNegocio: 'Imperio Barber Studio & Mobile',
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    telefono: '+54 9 11 5821-9901',
    esProveedorDomicilio: true,
    esProveedorSalon: true,
    saldoBilletera: 420.5,
    ubicacionActual: { lat: -34.5862, lng: -58.4231 },
    estaOnline: true,
    rating: 4.95,
    cantidadResenas: 184,
    precioPromedio: 26.0,
    tasaNoCancelacion50: 0.98,
    tiempoEstimadoLlegadaMin: 9,
    especialidades: ['Degradado / Fade', 'Barboterapia'],
    esCrueltyFree: true,
    kycVerificado: true,
    updatedAt: new Date().toISOString(),
  };

  const handleToggleOnlineBarbero = async () => {
    try {
      const res = await api.toggleBarberOnline(barberoPrincipal.id);
      setBarberos((prev) =>
        prev.map((b) => (b.id === barberoPrincipal.id ? res.barbero : b))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAceptarOrdenBarbero = async (ordenId: string) => {
    try {
      const res = await api.acceptOrder(ordenId);
      setOrdenActiva(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleIniciarViajeBarbero = async (ordenId: string) => {
    try {
      const res = await api.startTrip(ordenId);
      setOrdenActiva(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarcarLlegadaBarbero = async (ordenId: string) => {
    try {
      const res = await api.markArrived(ordenId);
      setOrdenActiva(res);
      sounds.playArrivedAlert();
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerificarPinBarbero = async (ordenId: string, pin: string) => {
    try {
      const res = await api.verifyPin(ordenId, pin);
      if (res.exito && res.orden) {
        setOrdenActiva(res.orden);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleFinalizarOrdenBarbero = async (ordenId: string) => {
    try {
      const res = await api.completeOrder(ordenId, 0);
      setOrdenActiva(res.orden);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCrearSmartSlotBarbero = async (barberoId: string, hora: string, desc: number) => {
    try {
      await api.createSmartSlot({
        barberoId,
        horaInicio: hora,
        precioOriginal: barberoPrincipal.precioPromedio,
        porcentajeDescuento: desc,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleRetirarBilleteraBarbero = async (monto: number) => {
    try {
      await api.withdrawWallet(barberoPrincipal.id, monto, 'mateo.barber.mp');
      cargarDatos();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReiniciarDemo = () => {
    setOrdenActiva(null);
    setAlertaSosActiva(null);
    cargarDatos();
  };

  const appTarget = import.meta.env.VITE_APP_TARGET;

  // Modo Nativo Móvil 1: App Cliente Exclusiva
  if (appTarget === 'client') {
    return (
      <div className="w-full h-screen bg-[#0a0c10] text-slate-100 flex flex-col font-sans overflow-hidden">
        {alertaSosActiva && (
          <div className="bg-red-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between sticky top-0 z-50 animate-pulse">
            <span>¡ALERTA SOS ENVIADA A CENTRAL 911!</span>
            <button onClick={() => setAlertaSosActiva(null)} className="px-2 py-0.5 bg-black/40 rounded">OK</button>
          </div>
        )}
        <ClientApp
          barberos={barberos}
          servicios={servicios}
          smartSlots={smartSlots}
          ordenActiva={ordenActiva}
          ubicacionCliente={ubicacionCliente}
          onCambiarUbicacion={(u) => setUbicacionCliente(u)}
          onCrearOrden={handleCrearOrdenCliente}
          onEnviarPropina={handleEnviarPropina}
          onActivarSos={handleActivarSos}
          onCerrarOrden={() => setOrdenActiva(null)}
        />
      </div>
    );
  }

  // Modo Nativo Móvil 2: App Profesional / Barbero Exclusiva
  if (appTarget === 'pro') {
    return (
      <div className="w-full h-screen bg-[#0a0c10] text-slate-100 flex flex-col font-sans overflow-hidden">
        {alertaSosActiva && (
          <div className="bg-red-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between sticky top-0 z-50 animate-pulse">
            <span>¡ALERTA SOS ACTIVA EN ORDEN!</span>
            <button onClick={() => setAlertaSosActiva(null)} className="px-2 py-0.5 bg-black/40 rounded">OK</button>
          </div>
        )}
        <BarberApp
          barbero={barberoPrincipal}
          ordenActiva={ordenActiva}
          onToggleOnline={handleToggleOnlineBarbero}
          onAceptarOrden={handleAceptarOrdenBarbero}
          onIniciarViaje={handleIniciarViajeBarbero}
          onMarcarLlegada={handleMarcarLlegadaBarbero}
          onVerificarPin={handleVerificarPinBarbero}
          onFinalizarOrden={handleFinalizarOrdenBarbero}
          onCrearSmartSlot={handleCrearSmartSlotBarbero}
          onRetirarBilletera={handleRetirarBilleteraBarbero}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090d] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      {/* ALERTA DE PÁNICO SOS GLOBAL FLOTANTE */}
      {alertaSosActiva && (
        <div className="bg-red-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between sticky top-0 z-50 animate-pulse shadow-xl">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>
              ¡ALERTA SOS EN TIEMPO REAL! Transmitiendo telemetría al Centro de Control de Seguridad 911 (Orden #{alertaSosActiva.ordenId?.slice(-6)})
            </span>
          </div>
          <button
            onClick={() => setAlertaSosActiva(null)}
            className="px-2 py-0.5 bg-black/40 hover:bg-black/60 rounded text-[11px] font-mono"
          >
            Silenciar
          </button>
        </div>
      )}

      {/* TOP NAVBAR DE CONTROL & SWITCHER DE DISPOSITIVOS */}
      <header className="bg-[#0e1117] border-b border-slate-800/90 px-4 py-2.5 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-black font-black text-lg shadow-lg shadow-amber-500/20">
            ✂️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-tight text-white">BarberGo</h1>
              <span className="bg-amber-500/20 text-amber-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-500/30 uppercase tracking-wider">
                v1.0 Global
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Marketplace On-Demand (Uber Model) + Agendamiento en Salón (OpenTable Model)
            </p>
          </div>
        </div>

        {/* SELECTOR DE VISTAS (COCKPIT DUAL, CLIENTE, BARBERO) */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setModoVista('DUAL')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                modoVista === 'DUAL'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Columns className="w-4 h-4" />
              <span className="hidden md:inline">Simulador Dual (Cockpit)</span>
            </button>
            <button
              onClick={() => setModoVista('CLIENTE')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                modoVista === 'CLIENTE'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>App Cliente</span>
            </button>
            <button
              onClick={() => setModoVista('BARBERO')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                modoVista === 'BARBERO'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Scissors className="w-4 h-4" />
              <span>App Barbero</span>
            </button>
          </div>

          {/* Toggle Panel Técnico */}
          <button
            onClick={() => setMostrarPanelTecnico(!mostrarPanelTecnico)}
            className={`p-2 rounded-xl border transition ${
              mostrarPanelTecnico
                ? 'bg-slate-800 border-amber-500/50 text-amber-400'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Ver Telemetría y Arquitectura PostGIS"
          >
            <Terminal className="w-4 h-4" />
          </button>

          {/* Botón Reiniciar Demo */}
          <button
            onClick={handleReiniciarDemo}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition"
            title="Reiniciar Demo y Estados"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ÁREA CENTRAL DE SIMULACIÓN */}
      <main className="flex-1 p-3 sm:p-6 flex items-center justify-center overflow-x-auto">
        <div className="w-full max-w-7xl">
          {/* MODO DUAL: DOS TELÉFONOS EN PARALELO (COCKPIT) */}
          {modoVista === 'DUAL' && (
            <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10">
              {/* SMARTPHONE 1: APP CLIENTE (iOS Frame) */}
              <div className="w-full max-w-[390px] h-[780px] bg-slate-950 rounded-[44px] p-3 border-4 border-slate-700 shadow-2xl ring-1 ring-amber-500/20 flex flex-col relative overflow-hidden">
                {/* Notch / Dynamic Island */}
                <div className="w-28 h-5 bg-black rounded-full mx-auto mb-2 flex items-center justify-center shrink-0 z-40">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 mr-2"></span>
                  <span className="w-2 h-2 rounded-full bg-blue-900/40"></span>
                </div>
                {/* Pantalla Cliente */}
                <div className="flex-1 rounded-[32px] overflow-hidden bg-[#0a0c10] border border-slate-900 flex flex-col">
                  <ClientApp
                    barberos={barberos}
                    servicios={servicios}
                    smartSlots={smartSlots}
                    ordenActiva={ordenActiva}
                    ubicacionCliente={ubicacionCliente}
                    onCambiarUbicacion={(u) => setUbicacionCliente(u)}
                    onCrearOrden={handleCrearOrdenCliente}
                    onEnviarPropina={handleEnviarPropina}
                    onActivarSos={handleActivarSos}
                    onCerrarOrden={() => setOrdenActiva(null)}
                  />
                </div>
              </div>

              {/* SMARTPHONE 2: APP PROFESIONAL / BARBERO (Android Frame) */}
              <div className="w-full max-w-[390px] h-[780px] bg-slate-950 rounded-[44px] p-3 border-4 border-slate-700 shadow-2xl ring-1 ring-emerald-500/20 flex flex-col relative overflow-hidden">
                {/* Camera Hole */}
                <div className="w-4 h-4 bg-black rounded-full mx-auto mb-2 border border-slate-800 shrink-0 z-40 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-900"></span>
                </div>
                {/* Pantalla Barbero */}
                <div className="flex-1 rounded-[32px] overflow-hidden bg-[#0a0c10] border border-slate-900 flex flex-col">
                  <BarberApp
                    barbero={barberoPrincipal}
                    ordenActiva={ordenActiva}
                    onToggleOnline={handleToggleOnlineBarbero}
                    onAceptarOrden={handleAceptarOrdenBarbero}
                    onIniciarViaje={handleIniciarViajeBarbero}
                    onMarcarLlegada={handleMarcarLlegadaBarbero}
                    onVerificarPin={handleVerificarPinBarbero}
                    onFinalizarOrden={handleFinalizarOrdenBarbero}
                    onCrearSmartSlot={handleCrearSmartSlotBarbero}
                    onRetirarBilletera={handleRetirarBilleteraBarbero}
                  />
                </div>
              </div>
            </div>
          )}

          {/* MODO SOLO CLIENTE */}
          {modoVista === 'CLIENTE' && (
            <div className="w-full max-w-md mx-auto h-[820px] bg-slate-950 rounded-[44px] p-3 border-4 border-slate-700 shadow-2xl flex flex-col overflow-hidden">
              <div className="w-28 h-5 bg-black rounded-full mx-auto mb-2 shrink-0 z-40"></div>
              <div className="flex-1 rounded-[32px] overflow-hidden bg-[#0a0c10] border border-slate-900 flex flex-col">
                <ClientApp
                  barberos={barberos}
                  servicios={servicios}
                  smartSlots={smartSlots}
                  ordenActiva={ordenActiva}
                  ubicacionCliente={ubicacionCliente}
                  onCambiarUbicacion={(u) => setUbicacionCliente(u)}
                  onCrearOrden={handleCrearOrdenCliente}
                  onEnviarPropina={handleEnviarPropina}
                  onActivarSos={handleActivarSos}
                  onCerrarOrden={() => setOrdenActiva(null)}
                />
              </div>
            </div>
          )}

          {/* MODO SOLO BARBERO */}
          {modoVista === 'BARBERO' && (
            <div className="w-full max-w-md mx-auto h-[820px] bg-slate-950 rounded-[44px] p-3 border-4 border-slate-700 shadow-2xl flex flex-col overflow-hidden">
              <div className="w-4 h-4 bg-black rounded-full mx-auto mb-2 border border-slate-800 shrink-0 z-40"></div>
              <div className="flex-1 rounded-[32px] overflow-hidden bg-[#0a0c10] border border-slate-900 flex flex-col">
                <BarberApp
                  barbero={barberoPrincipal}
                  ordenActiva={ordenActiva}
                  onToggleOnline={handleToggleOnlineBarbero}
                  onAceptarOrden={handleAceptarOrdenBarbero}
                  onIniciarViaje={handleIniciarViajeBarbero}
                  onMarcarLlegada={handleMarcarLlegadaBarbero}
                  onVerificarPin={handleVerificarPinBarbero}
                  onFinalizarOrden={handleFinalizarOrdenBarbero}
                  onCrearSmartSlot={handleCrearSmartSlotBarbero}
                  onRetirarBilletera={handleRetirarBilleteraBarbero}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* PANEL DE ARQUITECTURA DE SOFTWARE & POSTGIS TELEMETRÍA (COLAPSABLE) */}
      {mostrarPanelTecnico && (
        <TechArchitecturePanel ordenActiva={ordenActiva} barberos={barberos} />
      )}
    </div>
  );
};
