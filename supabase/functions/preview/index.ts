import { createClient } from 'npm:@supabase/supabase-js@2';
import { findImage } from './preview.js';

// verify_jwt va desactivado: el proyecto firma con ES256 y la sesión se comprueba aquí con getUser.
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

async function resolve(host: string): Promise<string[]> {
  const results = await Promise.allSettled([Deno.resolveDns(host, 'A'), Deno.resolveDns(host, 'AAAA')]);
  return results.flatMap(result => (result.status === 'fulfilled' ? result.value : []));
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers });

  const token = request.headers.get('Authorization')?.replace('Bearer ', '') ?? '';
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!);
  const { data } = await client.auth.getUser(token);
  if (!data.user) return reply({ error: 'Inicia sesión' }, 401);

  try {
    const { url } = await request.json();
    return reply({ image: await findImage(url, { fetcher: fetch, resolve }) });
  } catch {
    // Fallo pasajero: sin campo image para que la app lo reintente otro día.
    return reply({ error: 'No se pudo leer la página' }, 502);
  }
});
