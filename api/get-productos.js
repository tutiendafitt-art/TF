const { Pool } = require('pg');

// ---------------------------------------------------------------------------
// Configuración de este endpoint
// ---------------------------------------------------------------------------
const QUERY = "SELECT * FROM productos LIMIT 1000";
const PUBLIC_FIELDS = ['id', 'nombre', 'precio', 'categoria', 'imagen_url', 'genero', 'numero', 'descripcion', 'imagenes_galeria']; // Solo estos campos salen al público
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 60;     // por IP, por minuto, por instancia

// ---------------------------------------------------------------------------
// Conexión a la base de datos (se reutiliza entre invocaciones)
// ---------------------------------------------------------------------------
let pool;
function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_CA
        ? { ca: process.env.DATABASE_CA, rejectUnauthorized: true }
        : { rejectUnauthorized: true },
      max: 2,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000,
      query_timeout: 8000,
    });
    pool.on('error', () => {});
  }
  return pool;
}

// ---------------------------------------------------------------------------
// Límite de peticiones por IP (en memoria)
// ---------------------------------------------------------------------------
const hits = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, entry] of hits) {
      if (now - entry.start > RATE_WINDOW_MS) hits.delete(key);
    }
    if (hits.size > 5000) hits.clear();
  }
  const entry = hits.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQUESTS;
}

function getClientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return String(req.headers['x-real-ip'] || forwarded || (req.socket && req.socket.remoteAddress) || 'unknown');
}

function pickPublicFields(row) {
  const out = {};
  for (const field of PUBLIC_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(row, field)) out[field] = row[field];
  }
  return out;
}

function setSecurityHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------
export default async function handler(req, res) {
  setSecurityHeaders(res);

  // Solo lectura: únicamente GET (y HEAD)
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).json({ error: 'Método no permitido' });
  }

  // Bloquear peticiones hechas desde otros sitios web (hotlinking / abuso desde navegadores)
  const fetchSite = req.headers['sec-fetch-site'];
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site' && fetchSite !== 'none') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(403).json({ error: 'Acceso denegado' });
  }

  // Límite de peticiones
  if (isRateLimited(getClientIp(req))) {
    res.setHeader('Retry-After', '60');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(429).json({ error: 'Demasiadas solicitudes, intenta de nuevo en un minuto' });
  }

  try {
    const result = await getPool().query(QUERY);
    const rows = result.rows.map(pickPublicFields);

    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    return res.status(200).json(rows);
  } catch (error) {
    // El detalle del error solo va a los logs del servidor, nunca al público
    console.error('[api] error de base de datos:', error && error.code ? error.code : 'desconocido');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
