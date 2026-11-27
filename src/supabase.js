import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function submitLead(name, email, phone, message, source, tier) {
  const { data, error } = await supabase
    .from('leads')
    .insert([{
      name,
      email,
      phone,
      message,
      source,
      tier,
      created_at: new Date().toISOString(),
    }]);

  if (error) {
    console.error('Error submitting lead:', error);
    throw error;
  }

  return data;
}
