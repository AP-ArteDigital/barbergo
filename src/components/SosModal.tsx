// Protocolo de Seguridad: Botón de Pánico SOS En-App (Sección 7.2)
import React, { useState } from 'react';
import { AlertTriangle, PhoneCall, ShieldAlert, X, CheckCircle2 } from 'lucide-react';
import { sounds } from '../utils/audio';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmarSos: () => void;
  ordenId?: string;
  direccionActual?: string;
}

export const SosModal: React.FC<SosModalProps> = ({
  isOpen,
  onClose,
  onConfirmarSos,
  ordenId,
  direccionActual,
}) => {
  const [alertaEnviada, setAlertaEnviada] = useState(false);

  if (!isOpen) return null;

  const handleActivarPanico = () => {
    sounds.playSosSiren();
    setAlertaEnviada(true);
    onConfirmarSos();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-red-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#160b0b] border-2 border-red-500 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 text-center space-y-4">
        {!alertaEnviada ? (
          <>
            <div className="w-16 h-16 rounded-full bg-red-600/30 border-2 border-red-500 flex items-center justify-center mx-auto text-red-500 animate-pulse">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-wider">
                Botón SOS de Pánico
              </h3>
              <p className="text-xs text-red-200 mt-1">
                Transmisión prioritaria a Central de Seguridad BarberGo y enlace directo con autoridades (911).
              </p>
            </div>

            <div className="bg-red-900/30 border border-red-700/50 p-3 rounded-xl text-left text-xs space-y-1 text-slate-200">
              <div className="flex justify-between">
                <span className="text-red-400 font-bold">Orden:</span>
                <span className="font-mono">#{ordenId ? ordenId.slice(-6) : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-red-400 font-bold">Ubicación GPS:</span>
                <span className="text-right truncate max-w-[200px]">
                  {direccionActual || 'Coordenadas en tiempo real'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-red-400 font-bold">Telemetría:</span>
                <span className="text-emerald-400 font-bold">Canal Seguro Activo</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleActivarPanico}
                className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-black text-sm rounded-xl shadow-lg shadow-red-600/40 uppercase tracking-wider flex items-center justify-center gap-2 transition transform active:scale-95"
              >
                <AlertTriangle className="w-5 h-5" />
                <span>CONFIRMAR ALERTA DE EMERGENCIA</span>
              </button>
              <button
                onClick={onClose}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition"
              >
                Cancelar (Falsa Alarma)
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">Alerta SOS Transmitida</h3>
              <p className="text-xs text-slate-300 mt-2">
                Un operador de monitoreo está escuchando la telemetría y contactando al despacho policial más cercano a tu ubicación exacta.
              </p>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-amber-300 font-mono">
              Código de Incidencia: #SOS-{Date.now().toString().slice(-6)}
            </div>

            <button
              onClick={() => {
                setAlertaEnviada(false);
                onClose();
              }}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition"
            >
              Cerrar Notificación
            </button>
          </>
        )}
      </div>
    </div>
  );
};
