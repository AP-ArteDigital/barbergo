// Componente de Mapa Interactivo Geoespacial Leaflet
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Barbero, Orden, UbicacionGeo } from '../types';

interface MapComponentProps {
  ubicacionCliente: UbicacionGeo;
  barberos: Barbero[];
  ordenActiva?: Orden | null;
  onCambiarUbicacionCliente?: (nueva: UbicacionGeo) => void;
  modoRadarActivo?: boolean;
  radioKm?: number;
  altura?: string;
  interactivo?: boolean;
}

export const MapComponent: React.FC<MapComponentProps> = ({
  ubicacionCliente,
  barberos,
  ordenActiva,
  onCambiarUbicacionCliente,
  modoRadarActivo = false,
  radioKm = 5,
  altura = '340px',
  interactivo = true,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const radarCircleRef = useRef<L.Circle | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Inicializar mapa centrado en la ubicación del cliente
      const map = L.map(mapContainerRef.current, {
        center: [ubicacionCliente.lat, ubicacionCliente.lng],
        zoom: 14,
        zoomControl: false,
        attributionControl: false,
      });

      // Añadir capa de azulejos oscura estilo cyberpunk / luxury
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        {
          maxZoom: 19,
          subdomains: 'abcd',
        }
      ).addTo(map);

      // Control de zoom en esquina inferior derecha
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;

      if (interactivo && onCambiarUbicacionCliente) {
        map.on('click', (e) => {
          onCambiarUbicacionCliente({
            lat: Number(e.latlng.lat.toFixed(6)),
            lng: Number(e.latlng.lng.toFixed(6)),
            direccion: 'Ubicación seleccionada en mapa',
          });
        });
      }

      mapInstanceRef.current = map;
    }

    return () => {
      // Limpiar al desmontar
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Actualizar marcadores, círculos y rutas dinámicamente
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // 1. Marcador del Cliente
    const iconoCliente = L.divIcon({
      className: 'custom-client-marker',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-8 h-8 rounded-full bg-blue-600 border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold ring-4 ring-blue-500/30">
            📍
          </div>
          <div class="absolute -bottom-6 bg-slate-900/90 text-[10px] text-white px-2 py-0.5 rounded-full border border-slate-700 whitespace-nowrap shadow font-medium">
            Tú (${ubicacionCliente.direccion ? ubicacionCliente.direccion.slice(0, 16) : 'Aquí'})
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    L.marker([ubicacionCliente.lat, ubicacionCliente.lng], { icon: iconoCliente })
      .addTo(markersGroup)
      .bindPopup(`<b>Tu Ubicación</b><br>${ubicacionCliente.direccion || 'Destino'}`);

    // 2. Círculo de Radar Geoespacial (5km)
    if (radarCircleRef.current) {
      radarCircleRef.current.remove();
      radarCircleRef.current = null;
    }

    if (modoRadarActivo || ordenActiva?.estado === 'SEARCHING') {
      radarCircleRef.current = L.circle([ubicacionCliente.lat, ubicacionCliente.lng], {
        radius: radioKm * 1000,
        color: '#E5A93C',
        weight: 1.5,
        fillColor: '#E5A93C',
        fillOpacity: 0.08,
        dashArray: '4, 8',
      }).addTo(map);
    }

    // 3. Marcadores de Barberos
    if (ordenActiva && ordenActiva.barbero && ordenActiva.estado !== 'SEARCHING') {
      // Solo mostrar el barbero asignado con su telemetría en vivo
      const loc = ordenActiva.ubicacionActualBarbero || ordenActiva.barbero.ubicacionActual;
      const iconoBarberoAsignado = L.divIcon({
        className: 'custom-barber-assigned-marker',
        html: `
          <div class="relative flex items-center justify-center animate-bounce">
            <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 border-2 border-white shadow-xl flex items-center justify-center text-black text-sm font-extrabold ring-4 ring-amber-500/40">
              💈
            </div>
            <div class="absolute -bottom-7 bg-amber-500 text-black text-[10px] px-2 py-0.5 rounded-full font-bold shadow whitespace-nowrap">
              ${ordenActiva.barbero.nombre.split(' ')[0]} (En Camino)
            </div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      L.marker([loc.lat, loc.lng], { icon: iconoBarberoAsignado })
        .addTo(markersGroup)
        .bindPopup(`<b>${ordenActiva.barbero.nombreNegocio}</b><br>Estado: ${ordenActiva.estado}`);

      // Dibujar ruta entre barbero y cliente
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
      }
      routePolylineRef.current = L.polyline(
        [
          [loc.lat, loc.lng],
          [ubicacionCliente.lat, ubicacionCliente.lng],
        ],
        {
          color: '#E5A93C',
          weight: 4,
          opacity: 0.85,
          dashArray: '6, 8',
        }
      ).addTo(map);

      // Centrar mapa abarcando ambos puntos
      map.fitBounds(
        L.latLngBounds([
          [loc.lat, loc.lng],
          [ubicacionCliente.lat, ubicacionCliente.lng],
        ]),
        { padding: [50, 50], maxZoom: 15 }
      );
    } else {
      // Eliminar ruta anterior
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
        routePolylineRef.current = null;
      }

      // Mostrar barberos activos en el mapa
      barberos.forEach((b) => {
        const iconoBarbero = L.divIcon({
          className: 'custom-barber-marker',
          html: `
            <div class="relative group cursor-pointer">
              <div class="w-8 h-8 rounded-full bg-slate-900 border-2 ${
                b.estaOnline ? 'border-emerald-500' : 'border-slate-500'
              } shadow-lg flex items-center justify-center text-xs overflow-hidden">
                <img src="${b.foto}" alt="${b.nombre}" class="w-full h-full object-cover" />
              </div>
              <div class="absolute -top-1 -right-1 w-3 h-3 rounded-full ${
                b.estaOnline ? 'bg-emerald-500' : 'bg-slate-500'
              } border border-slate-950"></div>
              <div class="hidden group-hover:block absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded border border-slate-700 whitespace-nowrap z-50">
                ${b.nombreNegocio.slice(0, 15)} (★${b.rating})
              </div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        L.marker([b.ubicacionActual.lat, b.ubicacionActual.lng], { icon: iconoBarbero })
          .addTo(markersGroup)
          .bindPopup(`
            <div style="color: #0f172a; min-width: 140px;">
              <b>${b.nombreNegocio}</b><br/>
              <span style="color:#d97706; font-weight: bold;">★ ${b.rating}</span> (${b.cantidadResenas} reseñas)<br/>
              <span>${b.esProveedorDomicilio ? '🚗 A Domicilio' : ''} ${b.esProveedorSalon ? '🏬 En Salón' : ''}</span><br/>
              <b>Precio aprox: $${b.precioPromedio}</b>
            </div>
          `);
      });
    }
  }, [ubicacionCliente, barberos, ordenActiva, modoRadarActivo, radioKm]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 shadow-xl" style={{ height: altura }}>
      <div ref={mapContainerRef} className="w-full h-full" />
      {modoRadarActivo && (
        <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-full border border-amber-500/40 text-amber-400 text-xs flex items-center gap-2 shadow-lg z-[400]">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
          <span>Radar PostGIS Activo (Radio 5 km)</span>
        </div>
      )}
    </div>
  );
};
