import { GOOGLE_WEB_CLIENT_ID } from '../config'

/**
 * Inicio de sesión con Google.
 * BANTING no tiene servidor: el perfil (ID, nombre y email) se guarda SOLO en este dispositivo
 * y sirve para separar los datos de cada cuenta. No se guarda la foto ni ningún token.
 */
export interface Session {
  sub: string // ID de Google
  name: string
  givenName: string
  email: string
  demo?: boolean
  signedInAt: number
}

const KEY = 'banting.session.v1'

export const googleConfigured = GOOGLE_WEB_CLIENT_ID.trim().length > 0

const SUB_RE = /^[A-Za-z0-9_.-]{1,128}$/

/** Una sesión guardada solo se acepta si tiene la forma exacta esperada. */
function validSession(v: unknown): Session | null {
  if (!v || typeof v !== 'object') return null
  const s = v as Record<string, unknown>
  const str = (x: unknown, max: number) => (typeof x === 'string' && x.length <= max ? x : null)
  const sub = str(s.sub, 128)
  if (!sub || !SUB_RE.test(sub)) return null
  if (s.demo === true && googleConfigured) return null // el modo demo no existe en una versión configurada
  return {
    sub,
    name: str(s.name, 120) ?? 'Usuario',
    givenName: str(s.givenName, 60) ?? '',
    email: str(s.email, 254) ?? '',
    demo: s.demo === true ? true : undefined,
    signedInAt: typeof s.signedInAt === 'number' ? s.signedInAt : 0,
  }
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? validSession(JSON.parse(raw)) : null
  } catch {
    return memorySession
  }
}
let memorySession: Session | null = null

function storeSession(s: Session | null) {
  memorySession = s
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s))
    else localStorage.removeItem(KEY)
  } catch {
    /* sin almacenamiento persistente */
  }
}

/** Identificador corto y no reversible de la cuenta, para nombrar su base de datos local. */
export function accountKey(sub: string): string {
  let h = 2166136261
  for (let i = 0; i < sub.length; i++) {
    h ^= sub.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(36)
}

let initialized = false
async function plugin() {
  const { SocialLogin } = await import('@capgo/capacitor-social-login')
  if (!initialized) {
    // Solo necesitamos el perfil (nombre, email, ID); no pedimos acceso a ninguna API de Google.
    await SocialLogin.initialize({
      google: { webClientId: GOOGLE_WEB_CLIENT_ID, mode: 'online', skipAuthOnlyAuthorizationAfterSignIn: true },
    })
    initialized = true
  }
  return SocialLogin
}

export class AuthError extends Error {
  cancelled: boolean
  constructor(message: string, cancelled = false) {
    super(message)
    this.cancelled = cancelled
  }
}

export async function signInWithGoogle(): Promise<Session> {
  if (!googleConfigured) throw new AuthError('El inicio de sesión con Google aún no está configurado.')
  try {
    const SocialLogin = await plugin()
    const res = await SocialLogin.login({ provider: 'google', options: {} })
    const r = res.result as { profile?: { id: string | null; name: string | null; givenName: string | null; email: string | null } }
    const p = r.profile
    if (!p?.id) throw new AuthError('Google no ha devuelto el perfil. Inténtalo de nuevo.')
    const s = validSession({
      sub: p.id,
      name: p.name ?? p.email ?? 'Usuario',
      givenName: p.givenName ?? p.name?.split(' ')[0] ?? '',
      email: p.email ?? '',
      signedInAt: Date.now(),
    })
    if (!s) throw new AuthError('Google ha devuelto un perfil no válido.')
    storeSession(s)
    return s
  } catch (e) {
    if (e instanceof AuthError) throw e
    const msg = String((e as Error)?.message ?? e)
    const cancelled = /cancel/i.test(msg)
    throw new AuthError(cancelled ? 'Inicio de sesión cancelado.' : 'No se pudo iniciar sesión con Google.', cancelled)
  }
}

/** Solo disponible mientras no haya ID de cliente configurado (demo y desarrollo). */
export function signInDemo(): Session {
  if (googleConfigured) throw new AuthError('El modo demostración está desactivado.')
  const s: Session = { sub: 'demo', name: 'Invitado', givenName: '', email: '', demo: true, signedInAt: Date.now() }
  storeSession(s)
  return s
}

export async function signOut(): Promise<void> {
  storeSession(null)
  if (googleConfigured) {
    try {
      const SocialLogin = await plugin()
      await SocialLogin.logout({ provider: 'google' })
    } catch {
      /* la sesión local ya está cerrada */
    }
  }
}
