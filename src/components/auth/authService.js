// Cliente de cuentas de usuario (inicio de sesión y registro).
//
// El sitio es estático: no incluye backend ni proveedor de autenticación.
// La interfaz está siempre disponible, pero solo autentica contra un
// servicio REAL configurado en el momento de compilar:
//
//   VITE_API_AUTH_URL=https://api.ejemplo.mx/auth
//
// Contrato esperado del servicio (JSON):
//   POST {VITE_API_AUTH_URL}/login     { email, password }
//   POST {VITE_API_AUTH_URL}/register  { name, email, password }
//   Éxito (2xx):  { token, user: { id, name, email } }
//   Error (4xx/5xx): { message }  (401 = credenciales incorrectas,
//                                  409 = correo ya registrado)
//
// Sin VITE_API_AUTH_URL los formularios validan y muestran que el servicio
// no está configurado. Nunca se crean cuentas ni sesiones locales, y las
// contraseñas no se guardan en el navegador.

const RAW_URL = import.meta.env.VITE_API_AUTH_URL?.trim() ?? '';
const SESSION_KEY = 'drobot_auth_session_v1';

function validBaseUrl(value) {
  if (!value) return '';

  try {
    const url = new URL(value);
    const local = ['localhost', '127.0.0.1'].includes(url.hostname);

    // Las credenciales solo viajan cifradas (http solo en desarrollo local).
    if (url.protocol === 'https:' || (local && url.protocol === 'http:')) {
      return url.href.replace(/\/$/, '');
    }
  } catch {
    // URL inválida: se trata como no configurada.
  }

  return '';
}

const AUTH_URL = validBaseUrl(RAW_URL);

export const authConfigured = Boolean(AUTH_URL);

export const AUTH_NOT_CONFIGURED =
  'Las cuentas de Drobot aún no están disponibles: el servicio de autenticación está pendiente de configuración. Inténtalo más adelante.';

export class AuthError extends Error {}

const statusMessages = {
  login: {
    400: 'Revisa el correo y la contraseña.',
    401: 'Correo o contraseña incorrectos.',
    404: 'No existe una cuenta con ese correo.',
  },
  register: {
    400: 'Revisa los datos del formulario.',
    409: 'Ese correo ya está registrado. Inicia sesión.',
  },
};

/** Envía el formulario al servicio real. Devuelve la sesión o lanza AuthError. */
export async function authenticate(mode, { name, email, password }) {
  if (!authConfigured) throw new AuthError(AUTH_NOT_CONFIGURED);

  const body =
    mode === 'register' ? { name, email, password } : { email, password };

  let response;

  try {
    response = await fetch(`${AUTH_URL}/${mode === 'register' ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthError(
      'No se pudo conectar con el servicio de cuentas. Revisa tu conexión e inténtalo de nuevo.'
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new AuthError(
      data?.message ||
        statusMessages[mode][response.status] ||
        'El servicio de cuentas no pudo completar la solicitud. Inténtalo más tarde.'
    );
  }

  const user = data?.user;

  // Solo hay sesión si el servicio devuelve un token y un usuario.
  if (!data?.token || !user?.email) {
    throw new AuthError('El servicio de cuentas devolvió una respuesta no válida.');
  }

  const session = {
    token: data.token,
    user: { id: user.id ?? null, name: user.name || '', email: user.email },
  };

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento la sesión dura lo que la pestaña.
  }

  return session;
}

/** Sesión emitida por el servicio real (nunca existe sin él). */
export function getStoredSession() {
  if (!authConfigured) return null;

  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');

    return session?.token && session?.user?.email ? session : null;
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nada que limpiar.
  }
}
