-- Execute este script no SQL Editor do seu projeto no Supabase

-- 1. Tabela de Clientes
CREATE TABLE clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  document TEXT NOT NULL, -- CPF ou CNPJ
  email TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabela de Ordens de Serviço
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  expedition_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'aberto', -- 'aberto', 'producao_prazo', 'producao_vencendo', 'finalizado'
  
  -- Personalização
  has_personalization BOOLEAN DEFAULT false,
  
  -- Transporte
  has_transport BOOLEAN DEFAULT false,
  transport_type TEXT, -- 'fob', 'carrier', 'pickup'
  carrier_name TEXT,
  vehicle_plate TEXT,
  transport_release_date DATE,
  
  -- Financeiro
  is_financial_released BOOLEAN DEFAULT false,
  financial_release_date DATE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabela de Itens da Ordem de Serviço
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Políticas de Segurança (Row Level Security - RLS)
-- Para simplificar o desenvolvimento inicial, vamos permitir acesso anônimo (public)
-- Em produção, você deve restringir isso para usuários autenticados.

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir acesso total aos clientes" ON clients FOR ALL USING (true);
CREATE POLICY "Permitir acesso total às ordens" ON orders FOR ALL USING (true);
CREATE POLICY "Permitir acesso total aos itens" ON order_items FOR ALL USING (true);
