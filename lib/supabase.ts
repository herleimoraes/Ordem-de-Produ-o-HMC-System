import { createClient } from '@supabase/supabase-js';

// As variáveis de ambiente devem ser configuradas no painel de Secrets do AI Studio
// ou no arquivo .env.local para desenvolvimento local.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Cria e exporta o cliente do Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
