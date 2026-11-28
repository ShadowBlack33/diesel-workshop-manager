/**
 * Avisa en tiempo real a todos los dispositivos conectados que algo cambió.
 * Usa Supabase Realtime (Broadcast) por su API REST, así no se exponen
 * los datos de las tablas: el aviso solo dice "qué" cambió y cada app
 * vuelve a pedir la información a esta API con su propio login.
 */
export const CANAL_TALLER = 'taller-diesel'

export async function notificarCambio(evento: string, payload: Record<string, unknown> = {}) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) return

  try {
    await fetch(`${url}/realtime/v1/api/broadcast`, {
      method:  'POST',
      headers: {
        apikey:         key,
        // Las llaves nuevas de Supabase (sb_publishable_...) no van en Authorization
        ...(key.startsWith('sb_') ? {} : { Authorization: `Bearer ${key}` }),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ topic: CANAL_TALLER, event: evento, payload: { ...payload, en: Date.now() } }],
      }),
    })
  } catch (err) {
    console.error('No se pudo enviar el aviso en tiempo real', err)
  }
}
