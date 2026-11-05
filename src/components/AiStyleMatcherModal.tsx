// Módulo I+D: AI Barber Style Matcher (Visión Artificial / AR + IA)
import React, { useState } from 'react';
import { Sparkles, Camera, Check, X, Sliders, Layers, Scissors, ShieldCheck } from 'lucide-react';
import { EstiloIAAdjunto } from '../types';

interface AiStyleMatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAplicarEstilo: (estilo: EstiloIAAdjunto) => void;
  estiloActual?: EstiloIAAdjunto;
}

const ESTILOS_PRESETS = [
  {
    id: 'fade-low',
    nombre: 'Skin Fade Bajo + Texturizado',
    barba: 'Perfilado 3 días con navaja',
    descripcion: 'Degradado suave desde la patilla, volumen medio arriba con acabado mate texturizado.',
    longitudMm: '1.5mm',
    densidadBarba: 'Media',
    imagen: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=400&q=80',
    tags: ['Tendencia 2026', 'Popular', 'Urbano'],
  },
  {
    id: 'pompadour',
    nombre: 'Pompadour Clásico Ejecutivo',
    barba: 'Barba estructurada pulida',
    descripcion: 'Líneas limpias, peineado hacia atrás con pomada base agua y perfilado recto.',
    longitudMm: '3.0mm',
    densidadBarba: 'Poblada',
    imagen: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=400&q=80',
    tags: ['Elegante', 'Negocios', 'Tijera'],
  },
  {
    id: 'french-crop',
    nombre: 'French Crop Europeo + Disconnect',
    barba: 'Sin barba / Afeitado al ras',
    descripcion: 'Flequillo recto despuntado con fade alto en laterales. Ideal para rostro angulado.',
    longitudMm: '0.5mm',
    densidadBarba: 'Ninguna',
    imagen: 'https://images.unsplash.com/photo-1517832606589-7629c3397143?auto=format&fit=crop&w=400&q=80',
    tags: ['Vanguardia', 'Fácil Mantenimiento'],
  },
  {
    id: 'viking-beard',
    nombre: 'Ritual Barba Vikinga & Taper',
    barba: 'Barba completa degradada en pómulos',
    descripcion: 'Tratamiento de nutrición profunda con aceites esenciales y contorno simétrico.',
    longitudMm: '2.0mm',
    densidadBarba: 'Ultra Densa',
    imagen: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    tags: ['Barba Premium', 'Aceites Spa'],
  },
];

export const AiStyleMatcherModal: React.FC<AiStyleMatcherModalProps> = ({
  isOpen,
  onClose,
  onAplicarEstilo,
  estiloActual,
}) => {
  const [estiloSeleccionado, setEstiloSeleccionado] = useState(
    estiloActual
      ? ESTILOS_PRESETS.find((e) => e.nombre === estiloActual.nombreEstilo) || ESTILOS_PRESETS[0]
      : ESTILOS_PRESETS[0]
  );
  const [longitudFade, setLongitudFade] = useState('1.5mm');
  const [intensidadBarba, setIntensidadBarba] = useState('Media');
  const [generandoRender, setGenerandoRender] = useState(false);
  const [renderListo, setRenderListo] = useState(false);
  const [modoCamara, setModoCamara] = useState(false);

  if (!isOpen) return null;

  const handleSimularIA = () => {
    setGenerandoRender(true);
    setRenderListo(false);
    setTimeout(() => {
      setGenerandoRender(false);
      setRenderListo(true);
    }, 1200);
  };

  const handleConfirmar = () => {
    onAplicarEstilo({
      nombreEstilo: estiloSeleccionado.nombre,
      tipoBarba: `${estiloSeleccionado.barba} (${intensidadBarba})`,
      notasEstilo: `Fade graduado a ${longitudFade}. ${estiloSeleccionado.descripcion}`,
      imagenReferencia: estiloSeleccionado.imagen,
      render3DGenerado: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#12151c] border border-amber-500/30 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header con insignia I+D */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400">
              <Sparkles className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">AI Barber Style Matcher</h3>
                <span className="bg-amber-500/20 text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-500/40 uppercase tracking-wider">
                  I+D Vision AR
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pruébate estilos con Inteligencia Artificial y genera la ficha 3D para tu barbero
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* Visualizador Comparativo / Render */}
          <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 flex flex-col md:flex-row">
            {/* Imagen del estilo seleccionado con superposición AR */}
            <div className="relative md:w-1/2 h-56 sm:h-64 bg-slate-900 overflow-hidden group">
              <img
                src={estiloSeleccionado.imagen}
                alt={estiloSeleccionado.nombre}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

              {/* HUD Holográfico de Realidad Aumentada */}
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur px-2.5 py-1 rounded-md border border-cyan-500/40 text-[10px] text-cyan-300 font-mono flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <span>AR MESH: 1,420 PUNTOS FACIALES</span>
              </div>

              {renderListo && (
                <div className="absolute bottom-3 left-3 right-3 bg-emerald-950/80 backdrop-blur border border-emerald-500/50 p-2 rounded-lg text-xs text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Render 3D calibrado con la morfología de tu cráneo y barba.</span>
                </div>
              )}
            </div>

            {/* Panel de Ajustes Biométricos */}
            <div className="p-4 md:w-1/2 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                  Especificación de Corte
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">{estiloSeleccionado.nombre}</h4>
                <p className="text-xs text-slate-400 mt-1">{estiloSeleccionado.descripcion}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {estiloSeleccionado.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Controles interactivos */}
              <div className="space-y-3 pt-2 border-t border-slate-800/80">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <Scissors className="w-3 h-3 text-amber-400" /> Longitud Degradado
                    </span>
                    <span className="font-mono text-amber-400 font-bold">{longitudFade}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-[11px]">
                    {['0.0mm', '0.5mm', '1.5mm', '3.0mm'].map((val) => (
                      <button
                        key={val}
                        onClick={() => setLongitudFade(val)}
                        className={`py-1 rounded border transition ${
                          longitudFade === val
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                            : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <Layers className="w-3 h-3 text-emerald-400" /> Densidad de Barba
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">{intensidadBarba}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-[11px]">
                    {['Sutil', 'Media', 'Poblada'].map((val) => (
                      <button
                        key={val}
                        onClick={() => setIntensidadBarba(val)}
                        className={`py-1 rounded border transition ${
                          intensidadBarba === val
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                            : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Botón simular */}
              <button
                onClick={handleSimularIA}
                disabled={generandoRender}
                className="w-full py-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition shadow-lg disabled:opacity-50"
              >
                {generandoRender ? (
                  <>
                    <span className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                    <span>Procesando Red Neuronal...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Calcular Render 3D con IA</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Carrusel Selector de Estilos Disponibles */}
          <div>
            <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
              Seleccionar Catálogo de Estilos
            </h5>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ESTILOS_PRESETS.map((estilo) => {
                const esActivo = estiloSeleccionado.id === estilo.id;
                return (
                  <button
                    key={estilo.id}
                    onClick={() => {
                      setEstiloSeleccionado(estilo);
                      setLongitudFade(estilo.longitudMm);
                      setIntensidadBarba(estilo.densidadBarba);
                      setRenderListo(false);
                    }}
                    className={`relative rounded-xl overflow-hidden border p-2 text-left transition flex flex-col justify-between ${
                      esActivo
                        ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/30'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="w-full h-20 rounded-lg overflow-hidden mb-2 bg-slate-800">
                      <img src={estilo.imagen} alt={estilo.nombre} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white line-clamp-1">{estilo.nombre}</p>
                      <p className="text-[10px] text-slate-400 line-clamp-1">{estilo.barba}</p>
                    </div>
                    {esActivo && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer con Acción */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirmar}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-2 transition transform active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>Adjuntar Ficha AR a la Orden</span>
          </button>
        </div>
      </div>
    </div>
  );
};
