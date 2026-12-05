// Proxy verso l'API gratuita "Quotazioni immobiliari OMI" di 3eurotools.it (dati Agenzia Entrate - OMI)
// Uso: /.netlify/functions/omi?codice_comune=L833&zona_omi=B1&tipo_immobile=abitazioni_civili
const ALLOWED = ['codice_comune', 'zona_omi', 'tipo_immobile', 'operazione', 'metri_quadri'];

exports.handler = async (event) => {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json; charset=utf-8' };
  const qs = new URLSearchParams();
  for (const k of ALLOWED) {
    const v = (event.queryStringParameters || {})[k];
    if (v) qs.set(k, String(v).slice(0, 40));
  }
  if (!qs.get('codice_comune')) return { statusCode: 400, headers, body: JSON.stringify({ error: 'codice_comune mancante' }) };
  if (!qs.get('metri_quadri')) qs.set('metri_quadri', '1');      // così min/max sono €/m²
  if (!qs.get('operazione')) qs.set('operazione', 'acquisto');
  try {
    const r = await fetch('https://3eurotools.it/api-quotazioni-immobiliari-omi/ricerca?' + qs, {
      headers: { 'User-Agent': 'valore-case-viareggio (netlify function)' }
    });
    const body = await r.text();
    return { statusCode: r.status, headers: { ...headers, 'Cache-Control': 'public, max-age=86400' }, body };
  } catch (e) {
    return { statusCode: 502, headers, body: JSON.stringify({ error: String(e) }) };
  }
};
