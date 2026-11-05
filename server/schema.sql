-- ====================================================================
-- BARBERGO GLOBAL v1.0 — ESQUEMA RELACIONAL POSTGRESQL 16 + POSTGIS
-- Estructura optimizada para alta velocidad de lectura con índices SP-GiST
-- ====================================================================

-- 1. Extensión para soporte de geolocalización y funciones espaciales
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Tabla de Usuarios Base (Clientes y Profesionales)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('CLIENT', 'BARBER', 'ADMIN')),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabla de Barberos / Salones con ubicación física y dinámica (Sección 6)
CREATE TABLE IF NOT EXISTS barbers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  business_name VARCHAR(120) NOT NULL,
  is_home_provider BOOLEAN DEFAULT TRUE,
  is_salon_provider BOOLEAN DEFAULT FALSE,
  wallet_balance NUMERIC(12,2) DEFAULT 0.00,
  current_location GEOMETRY(Point, 4326),
  salon_location GEOMETRY(Point, 4326),
  salon_address VARCHAR(255),
  is_online BOOLEAN DEFAULT FALSE,
  rating NUMERIC(3,2) DEFAULT 5.00,
  reviews_count INT DEFAULT 0,
  average_price NUMERIC(10,2) DEFAULT 25.00,
  non_cancellation_rate NUMERIC(4,3) DEFAULT 1.000,
  is_cruelty_free BOOLEAN DEFAULT TRUE,
  kyc_verified BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índice geoespacial SP-GiST para búsquedas hiperlocales ultra rápidas (< 10ms)
CREATE INDEX IF NOT EXISTS idx_barbers_location ON barbers USING GIST(current_location);
CREATE INDEX IF NOT EXISTS idx_barbers_salon_location ON barbers USING GIST(salon_location);

-- 4. Tabla de Catálogo de Servicios
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(120) NOT NULL,
  description TEXT,
  duration_minutes INT NOT NULL,
  salon_price NUMERIC(10,2) NOT NULL,
  home_price NUMERIC(10,2) NOT NULL,
  is_cruelty_free BOOLEAN DEFAULT TRUE,
  icon VARCHAR(50) DEFAULT 'scissors'
);

-- 5. Tabla de Reservas / Pedidos On-Demand (Sección 6)
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES users(id),
  barber_id UUID REFERENCES barbers(id),
  service_id UUID REFERENCES services(id),
  service_type VARCHAR(20) NOT NULL CHECK (service_type IN ('SALON', 'HOME')),
  status VARCHAR(30) NOT NULL DEFAULT 'SEARCHING' CHECK (status IN (
    'SEARCHING', 'ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'
  )),
  total_price NUMERIC(10,2) NOT NULL,
  platform_fee NUMERIC(10,2) NOT NULL,
  barber_earnings NUMERIC(10,2) NOT NULL,
  tip_amount NUMERIC(10,2) DEFAULT 0.00,
  destination GEOMETRY(Point, 4326) NOT NULL,
  destination_address TEXT,
  verification_pin VARCHAR(4) NOT NULL,
  ir_score NUMERIC(5,4),
  ai_style_attachment JSONB,
  payment_method VARCHAR(30) DEFAULT 'MERCADOPAGO_SPLIT',
  payment_status VARCHAR(30) DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  started_trip_at TIMESTAMP WITH TIME ZONE,
  arrived_at TIMESTAMP WITH TIME ZONE,
  service_started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_orders_destination ON orders USING GIST(destination);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- 6. Tabla de Smart Slots (Flash Sales -30% para salones)
CREATE TABLE IF NOT EXISTS smart_slots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  barber_id UUID NOT NULL REFERENCES barbers(id),
  start_time_slot VARCHAR(60) NOT NULL,
  original_price NUMERIC(10,2) NOT NULL,
  discount_percentage INT DEFAULT 30,
  flash_price NUMERIC(10,2) NOT NULL,
  available_chairs INT DEFAULT 1,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Tabla de Billetera Digital y Registro Contable Split Payment
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  barber_id UUID NOT NULL REFERENCES barbers(id),
  order_id UUID REFERENCES orders(id),
  type VARCHAR(30) NOT NULL CHECK (type IN ('SPLIT_ORDEN', 'PROPINA', 'RETIRO_BANCARIO', 'COMISION')),
  amount NUMERIC(12,2) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'COMPLETED',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
