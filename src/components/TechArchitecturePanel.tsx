// Panel de Arquitectura de Software, Base de Datos PostGIS y Telemetría en Tiempo Real
import React from 'react';
import { Database, Cpu, Activity, ShieldCheck, Terminal, Layers, Server } from 'lucide-react';
import { Barbero, Orden } from '../types';

interface TechArchitecturePanelProps {
  ordenActiva: Orden | null;
  barberos: Barbero[];
}

export const TechArchitecturePanel: React.FC<TechArchitecturePanelProps> = ({
  ordenActiva,
  barberos,
}) => {
  return (
    <div className="p-4 bg-[#0d1017] border-t border-slate-800 text-xs text-slate-300 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-amber-400" />
          <h3 className="font-mono font-bold text-white text-sm">
            BarberGo Telemetría & Arquitectura I+D (PostGIS + Redis + NestJS Specs)
          </h3>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
            PostGIS 16: ST_DistanceSphere Activo
          </span>
          <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30">
            WebSocket Pub/Sub: ~12ms Latencia
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px]">
        {/* PostGIS Schema & Query Activa */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
            <Database className="w-3.5 h-3.5" />
            <span>PostGIS Geofencing Query (SQL DDL)</span>
          </div>
          <pre className="text-[10px] text-slate-400 overflow-x-auto p-2 bg-black/60 rounded border border-slate-900 leading-relaxed">
{`-- Radio dinámico d_max = 5000m
SELECT id, business_name,
  ST_DistanceSphere(
    current_location,
    ST_MakePoint(${ordenActiva?.destino.lng || -58.428}, ${ordenActiva?.destino.lat || -34.588})
  ) AS distancia_metros
FROM barbers
WHERE is_online = true
  AND ST_DWithin(
    current_location::geography,
    ST_MakePoint(${ordenActiva?.destino.lng || -58.428}, ${ordenActiva?.destino.lat || -34.588})::geography,
    5000
  );`}
          </pre>
        </div>

        {/* IR Multi-Factorial Math Engine */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <Cpu className="w-3.5 h-3.5" />
            <span>Fórmula Algoritmo IR (Sección 3)</span>
          </div>
          <div className="space-y-1 text-[10px] text-slate-300">
            <div className="p-1.5 bg-black/60 rounded border border-slate-900 font-mono text-amber-300">
              IR = 0.35·S_dist + 0.20·S_precio + 0.25·S_rating + 0.10·S_eta + 0.10·S_cancel
            </div>
            <div className="space-y-0.5 text-slate-400 pt-1">
              <p>• S_dist (35%): Inverso distancia d/d_max (1 - {ordenActiva?.desgloseIR?.distanciaKm || 1.2}/5.0)</p>
              <p>• S_precio (20%): Competitividad vs media zona</p>
              <p>• S_rating (25%): Normalizado base 5.0 (★{barberos[0]?.rating})</p>
              <p>• S_eta (10%): Estimación de tráfico vehicular</p>
              <p>• S_cancel (10%): Tasa no-cancelación últimos 50 viajes ({barberos[0]?.tasaNoCancelacion50 * 100}%)</p>
            </div>
          </div>
        </div>

        {/* Split Payment & Seguridad KYC */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-1.5 text-blue-400 font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Split Payment & Protocolo PIN</span>
          </div>
          <div className="space-y-1 text-[10px] text-slate-300">
            <div className="flex justify-between border-b border-slate-800 pb-1">
              <span>Split Domicilio:</span>
              <span className="text-emerald-400 font-bold">80% Barbero / 20% BarberGo</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1">
              <span>Split Salón:</span>
              <span className="text-emerald-400 font-bold">90% Salón / 10% BarberGo</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1">
              <span>PIN 4 Dígitos:</span>
              <span className="text-amber-400 font-bold">{ordenActiva?.pinVerificacion || '4829'} (Hash SHA-256)</span>
            </div>
            <div className="flex justify-between">
              <span>Biometría KYC:</span>
              <span className="text-blue-400 font-bold">Liveness Check Validado</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
