// Servicio API & Socket.IO Client para BarberGo

import { io, Socket } from 'socket.io-client';
import { Barbero, Orden, ServicioCatalogo, SmartSlot, TipoServicio, UbicacionGeo } from '../types';

// Configuración dinámica de URL para APK nativo y Web
const BASE_URL = import.meta.env.VITE_API_URL || '';
const API_BASE = BASE_URL ? `${BASE_URL.replace(/\/$/, '')}/api` : '/api';

// Inicializar cliente Socket.IO conectado al servidor correspondiente
export const socket: Socket = io(BASE_URL || undefined, {
  transports: ['websocket', 'polling'],
  autoConnect: true,
});

export const api = {
  // 1. Obtener estado del servidor
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  },

  // 2. Obtener catálogo
  async getCatalog(): Promise<ServicioCatalogo[]> {
    const res = await fetch(`${API_BASE}/catalog`);
    return res.json();
  },

  // 3. Listar barberos con geo-filtro y cálculo IR
  async getBarbers(params?: {
    tipo?: TipoServicio;
    lat?: number;
    lng?: number;
    crueltyFree?: boolean;
    search?: string;
  }): Promise<{ resultados: Barbero[]; totalCandidatos: number }> {
    const query = new URLSearchParams();
    if (params?.tipo) query.append('tipo', params.tipo);
    if (params?.lat) query.append('lat', params.lat.toString());
    if (params?.lng) query.append('lng', params.lng.toString());
    if (params?.crueltyFree) query.append('crueltyFree', 'true');
    if (params?.search) query.append('search', params.search);

    const res = await fetch(`${API_BASE}/barbers?${query.toString()}`);
    return res.json();
  },

  // 4. Alternar estado online de un barbero
  async toggleBarberOnline(barberId: string): Promise<{ barbero: Barbero }> {
    const res = await fetch(`${API_BASE}/barbers/${barberId}/toggle-online`, {
      method: 'POST',
    });
    return res.json();
  },

  // 5. Ofertas Flash / Smart Slots
  async getSmartSlots(): Promise<SmartSlot[]> {
    const res = await fetch(`${API_BASE}/smart-slots`);
    return res.json();
  },

  async createSmartSlot(payload: {
    barberoId: string;
    horaInicio: string;
    precioOriginal: number;
    porcentajeDescuento: number;
  }): Promise<SmartSlot> {
    const res = await fetch(`${API_BASE}/smart-slots/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // 6. Obtener órdenes activas
  async getActiveOrders(): Promise<Orden[]> {
    const res = await fetch(`${API_BASE}/orders/active`);
    return res.json();
  },

  // 7. Crear Orden / Despacho On-Demand
  async createOrder(payload: {
    clienteNombre: string;
    clienteTelefono: string;
    servicioId: string;
    tipoServicio: TipoServicio;
    destino: UbicacionGeo;
    barberoPreseleccionadoId?: string;
    metodoPago?: string;
    estiloIA?: any;
  }): Promise<Orden> {
    const res = await fetch(`${API_BASE}/orders/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // 8. Barbero Acepta Solicitud
  async acceptOrder(orderId: string): Promise<Orden> {
    const res = await fetch(`${API_BASE}/orders/${orderId}/accept`, {
      method: 'POST',
    });
    return res.json();
  },

  // 9. Barbero Inicia Viaje hacia destino (activa telemetría GPS)
  async startTrip(orderId: string): Promise<Orden> {
    const res = await fetch(`${API_BASE}/orders/${orderId}/start-trip`, {
      method: 'POST',
    });
    return res.json();
  },

  // 10. Forzar Arribo (<50m)
  async markArrived(orderId: string): Promise<Orden> {
    const res = await fetch(`${API_BASE}/orders/${orderId}/arrived`, {
      method: 'POST',
    });
    return res.json();
  },

  // 11. Verificar PIN de 4 dígitos para iniciar servicio
  async verifyPin(orderId: string, pin: string): Promise<{ exito: boolean; orden?: Orden; error?: string }> {
    const res = await fetch(`${API_BASE}/orders/${orderId}/verify-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    return res.json();
  },

  // 12. Finalizar Orden y Split Payment
  async completeOrder(orderId: string, propina: number = 0): Promise<{ exito: boolean; orden: Orden }> {
    const res = await fetch(`${API_BASE}/orders/${orderId}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ propina }),
    });
    return res.json();
  },

  // 13. Protocolo SOS de Emergencia
  async triggerSos(orderId: string, remitente: 'CLIENTE' | 'BARBERO', coordenadas?: UbicacionGeo) {
    const res = await fetch(`${API_BASE}/orders/${orderId}/sos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ remitente, coordenadas }),
    });
    return res.json();
  },

  // 14. Billetera Digital & Retiros
  async getWallet(barberId: string) {
    const res = await fetch(`${API_BASE}/wallet/${barberId}`);
    return res.json();
  },

  async withdrawWallet(barberId: string, monto: number, cbuAlias?: string) {
    const res = await fetch(`${API_BASE}/wallet/${barberId}/withdraw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ monto, cbuAlias }),
    });
    return res.json();
  },
};
