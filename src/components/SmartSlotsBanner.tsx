// Componente Smart Slots (Flash Sales -30% para salones físicos)
import React from 'react';
import { Zap, Clock, Tag, ChevronRight } from 'lucide-react';
import { SmartSlot } from '../types';

interface SmartSlotsBannerProps {
  slots: SmartSlot[];
  onSeleccionarSlot: (slot: SmartSlot) => void;
}

export const SmartSlotsBanner: React.FC<SmartSlotsBannerProps> = ({
  slots,
  onSeleccionarSlot,
}) => {
  if (!slots || slots.length === 0) return null;

  return (
    <div className="w-full mb-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Smart Slots: Ofertas Flash Salones (-30%)
          </h4>
        </div>
        <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30 font-semibold">
          Cupos Limitados
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {slots.map((slot) => (
          <div
            key={slot.id}
            className="p-3 rounded-xl bg-gradient-to-r from-amber-950/30 via-slate-900 to-slate-900 border border-amber-500/30 flex items-center justify-between hover:border-amber-400 transition cursor-pointer group shadow-md"
            onClick={() => onSeleccionarSlot(slot)}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>{slot.horaInicio}</span>
              </div>
              <p className="text-xs font-semibold text-white group-hover:text-amber-300 transition">
                {slot.nombreNegocio}
              </p>
              <div className="flex items-center gap-2 text-xs">
                <span className="line-through text-slate-500">${slot.precioOriginal}</span>
                <span className="text-emerald-400 font-extrabold text-sm">${slot.precioFlash}</span>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.5 rounded font-bold">
                  -{slot.porcentajeDescuento}%
                </span>
              </div>
            </div>

            <button className="px-3 py-1.5 bg-amber-500 text-black font-extrabold text-xs rounded-lg flex items-center gap-1 group-hover:bg-amber-400 transition shadow">
              <span>Reservar</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
