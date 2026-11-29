import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// True when Postgres rejected the insert because this email is already stored
// (the leads table uses email as its primary key).
export function isDuplicateLead(error) {
  if (!error || typeof error !== 'object') return false;
  if (String(error.code) === '23505') return true;
  const text = `${error.message || ''} ${error.details || ''}`.toLowerCase();
  return text.includes('duplicate key') || text.includes('unique constraint');
}

export async function submitLead(name, email, phone, message, source, tier) {
  try {
    // Do not chain .select(). Visitors are not allowed to read leads, and
    // asking the API to return the new row fails when that read is blocked.
    const { error } = await supabase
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

    if (!error) {
      return { ok: true, duplicate: false };
    }

    if (isDuplicateLead(error)) {
      return { ok: true, duplicate: true };
    }

    console.error('Error submitting lead:', error.code || '', error.message || error);
    return { ok: false, duplicate: false };
  } catch (error) {
    console.error('Error submitting lead:', error);
    return { ok: false, duplicate: false };
  }
}
