# 💈 BarberGo — Edición Global v1.0
### Plataforma Marketplace On-Demand Hiperlocal & Agendamiento Geo-posicionado

BarberGo es una plataforma integral de servicios de estética y barbería que fusiona:
1. **Logística en tiempo real a domicilio (Modelo Uber / On-Demand)**
2. **Agendamiento inteligente y gestión de sillas en salón físico (Modelo PedidosYa / OpenTable)**
3. **Motor I+D de despacho dinámico mediante Índice de Relevancia (IR)**
4. **Módulo AR/IA: AI Barber Style Matcher** para simulación de cortes 3D antes de ordenar
5. **Smart Slots**: Llenado dinámico de huecos desocupados con ofertas Flash (-30%)

---

## 🚀 Puesta en Marcha Rápida (Muestra Funcional Hoy)

El proyecto está completamente implementado y listo para ejecutarse en tu equipo.

### 1. Iniciar en Modo Desarrollo (Hot-Reloading)
Ejecuta concurrentemente el servidor backend (Node.js + WebSockets en puerto `3001`) y el frontend React (Vite en puerto `5173`):

```bash
npm run dev
```

Abre tu navegador en:
👉 **[http://localhost:5173](http://localhost:5173)**

### 2. Iniciar en Modo Servidor Unificado (Producción)
Si deseas ejecutar todo en un único puerto optimizado:

```bash
npm run build
npm start
```

Abre tu navegador en:
👉 **[http://localhost:3001](http://localhost:3001)**

---

## 📱 Modos de Demostración Disponibles en Pantalla

En la barra superior de la aplicación encontrarás un conmutador de vistas interactivo:

1. **🖥️ Simulador Dual (Cockpit - Recomendado para Demos)**:
   - Presenta dos teléfonos inteligentes en paralelo (**iPhone 16 Pro** para el Cliente y **Android** para el Barbero).
   - Cualquier acción realizada en el Cliente (pedir corte, elegir estilo IA, solicitar despacho) impacta instantáneamente en la pantalla del Barbero mediante WebSockets con sonido y cuenta regresiva.
   - El barbero acepta, inicia viaje (el GPS transmite cada 3 segundos en el mapa de ambos), llega, solicita el PIN de 4 dígitos, realiza el servicio y captura el pago Split (80/20).
2. **👤 App Cliente**: Vista de pantalla completa del smartphone del Cliente.
3. **💈 App Barbero / Salón**: Vista de pantalla completa del smartphone del Profesional.
4. **📊 Panel de Telemetría & Arquitectura (PostGIS + Redis + NestJS)**:
   - Visualizador de las sentencias SQL PostGIS (`ST_DWithin`, `ST_DistanceSphere`), fórmulas matemáticas del $IR$, eventos pub/sub y estado de los fondos.

---

## 🧠 Núcleo I+D: Algoritmo de Índice de Relevancia (IR)

Implementado en `server/irEngine.ts` según la especificación:

$$\text{IR} = (w_1 \cdot S_{dist}) + (w_2 \cdot S_{precio}) + (w_3 \cdot S_{rating}) + (w_4 \cdot S_{eta}) + (w_5 \cdot S_{cancel})$$

- **$w_1 = 0.35$ ($S_{dist}$)**: Inverso de la distancia real en ruta $(1 - d / d_{max})$ con $d_{max} = 5.0$ km.
- **$w_2 = 0.20$ ($S_{precio}$)**: Competitividad contra la media de precios de la zona.
- **$w_3 = 0.25$ ($S_{rating}$)**: Calificación promedio normalizada base 5 estrellas.
- **$w_4 = 0.10$ ($S_{eta}$)**: Estimación de tiempo de arribo por tráfico.
- **$w_5 = 0.10$ ($S_{cancel}$)**: Tasa de no-cancelación de los últimos 50 viajes.

---

## 🔄 Máquina de Estados del Pedido (Domicilio)

| Estado | Evento Disparador | Acción del Sistema |
| :--- | :--- | :--- |
| `SEARCHING` | Cliente solicita corte a domicilio. | Broadcast WebSocket a barberos con mayor $IR$ en radio de 5km con cuenta regresiva de 30s. |
| `ACCEPTED` | Barbero acepta dentro de 30s. | Preautorización retenida en pasarela de pagos. |
| `ON_THE_WAY` | Barbero presiona "Iniciar Viaje". | Streaming de telemetría GPS cada 3 segundos visualizado en el mapa Leaflet. |
| `ARRIVED` | GPS barbero a menos de 50m. | Push al cliente: "Tu barbero ha llegado". Habilita teclado PIN en la app del barbero. |
| `IN_PROGRESS` | Barbero ingresa PIN de 4 dígitos. | Comienza cronómetro en tiempo real del servicio. |
| `COMPLETED` | Barbero finaliza en app. | Captura de pago con Split automatizado (80% Barbero, 20% BarberGo) y propina 100% directa. |

---

## 🛡️ Seguridad y Confianza (Sección 7)

- **Validación por PIN de 4 dígitos**: El profesional no puede iniciar el servicio sin el código privado que sólo el cliente ve en su pantalla.
- **Botón SOS de Pánico En-App**: Transmisión inmediata con coordenadas GPS a central de monitoreo 911 y BarberGo Safety.
- **Insignias KYC**: Verificación de identidad y certificados de estilismo.

---

## 💡 Innovaciones I+D Integradas

1. **AI Barber Style Matcher (AR + IA)**: Probador facial interactivo que calibra longitud del degradado (mm), densidad de barba y genera una ficha técnica 3D adjunta a la orden.
2. **Smart Slots**: Los salones publican ofertas Flash automáticas con un **-30% de descuento** para cubrir sillas desocupadas en los próximos 45 minutos.

---

## 🧪 Pruebas Unitarias

Para comprobar la exactitud matemática del motor geoespacial y financiero:

```bash
npx tsx server/test-engine.ts
```
