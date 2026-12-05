import { useEffect, useState } from 'react';
import { LogIn, UserPlus, X } from 'lucide-react';

const USERS_STORAGE_KEY = 'drobot_auth_users_v1';
const SESSION_STORAGE_KEY = 'drobot_auth_session_v1';

const AUTH_API_URL =
  import.meta.env.VITE_API_AUTH_URL?.trim() ||
  import.meta.env.VITE_API_PROYECTOS_URL?.trim() ||
  '';

function readLocalUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  onClose,
  onAuthSuccess,
}) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusError, setStatusError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setStatusError('');
      setPassword('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e) {
      if (e.key === 'Escape') onClose?.();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function saveSession(sessionUser) {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
    } catch {
      // Ignorar errores de almacenamiento
    }
    onAuthSuccess?.(sessionUser);
    onClose?.();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatusError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setStatusError('Ingresa un correo electrónico válido.');
      return;
    }
    if (!password || password.length < 4) {
      setStatusError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (mode === 'register' && !cleanName) {
      setStatusError('Ingresa tu nombre para registrarte.');
      return;
    }

    setSubmitting(true);

    try {
      // Si tienes endpoint de auth configurado en .env, intenta usarlo primero
      if (AUTH_API_URL && import.meta.env.VITE_API_AUTH_URL?.trim()) {
        const endpoint =
          mode === 'register'
            ? `${AUTH_API_URL.replace(/\/$/, '')}/register`
            : `${AUTH_API_URL.replace(/\/$/, '')}/login`;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            mode === 'register'
              ? { name: cleanName, email: cleanEmail, password }
              : { email: cleanEmail, password }
          ),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'No se pudo completar la autenticación.');
        }

        const remoteUser = data.user ?? {
          name: data.name || cleanName || cleanEmail.split('@')[0],
          email: data.email || cleanEmail,
          token: data.token ?? null,
        };
        saveSession(remoteUser);
        return;
      }

      // Modo local (sin servidor) con localStorage
      const users = readLocalUsers();

      if (mode === 'register') {
        const exists = users.some(u => u.email === cleanEmail);
        if (exists) {
          setStatusError('Ese correo ya está registrado en local. Inicia sesión.');
          return;
        }

        const newUser = {
          id: `user-${Date.now()}`,
          name: cleanName,
          email: cleanEmail,
          password,
        };
        writeLocalUsers([...users, newUser]);

        saveSession({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
        });
      } else {
        const found = users.find(
          u => u.email === cleanEmail && u.password === password
        );

        if (!found) {
          setStatusError(
            'Correo o contraseña incorrectos en local. Si aún no tienes cuenta, regístrate.'
          );
          return;
        }

        saveSession({
          id: found.id,
          name: found.name,
          email: found.email,
        });
      }
    } catch (err) {
      setStatusError(err.message || 'Ocurrió un error al procesar tu solicitud.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="pj-auth-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pj-auth-title"
      onClick={onClose}
    >
      <div className="pj-auth-modal" onClick={e => e.stopPropagation()}>
        <div className="pj-auth-top">
          <div className="pj-auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`pj-auth-tab ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('login');
                setStatusError('');
              }}
            >
              <LogIn size={16} aria-hidden="true" />
              Iniciar sesión
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`pj-auth-tab ${mode === 'register' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('register');
                setStatusError('');
              }}
            >
              <UserPlus size={16} aria-hidden="true" />
              Registrarse
            </button>
          </div>

          <button
            type="button"
            className="pj-auth-close"
            aria-label="Cerrar ventana"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <h2 id="pj-auth-title" className="pj-auth-heading">
          {mode === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta en Drobot'}
        </h2>
        <p className="pj-auth-sub">
          {mode === 'login'
            ? 'Accede con tu cuenta para gestionar tus proyectos y guardados.'
            : 'Regístrate para guardar tus preferencias y proyectos en local o servidor.'}
        </p>

        <form className="pj-auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="pj-auth-field">
              <span>Nombre completo</span>
              <input
                type="text"
                placeholder="Ej. UserName"
                value={name}
                onChange={e => setName(e.target.value)}
                autoComplete="name"
              />
            </label>
          )}

          <label className="pj-auth-field">
            <span>Correo electrónico</span>
            <input
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>

          <label className="pj-auth-field">
            <span>Contraseña</span>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={
                mode === 'register' ? 'new-password' : 'current-password'
              }
            />
          </label>

          {statusError && (
            <p className="pj-auth-error" role="alert">
              {statusError}
            </p>
          )}

          <button
            type="submit"
            className="pj-auth-submit"
            disabled={submitting}
          >
            {submitting
              ? 'Procesando...'
              : mode === 'login'
              ? 'Entrar'
              : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}