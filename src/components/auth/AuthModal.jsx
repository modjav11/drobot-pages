import { useEffect, useId, useRef, useState } from 'react';
import { Info, LogIn, UserPlus, X } from 'lucide-react';

import {
  AUTH_NOT_CONFIGURED,
  authConfigured,
  authenticate,
} from './authService';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 8;

function validate(mode, { name, email, password, confirm }) {
  const errors = {};

  if (mode === 'register' && name.trim().length < 2) {
    errors.name = 'Escribe tu nombre (mínimo 2 caracteres).';
  }

  if (!email.trim()) {
    errors.email = 'Escribe tu correo electrónico.';
  } else if (!EMAIL.test(email.trim())) {
    errors.email = 'El correo no tiene un formato válido.';
  }

  if (!password) {
    errors.password = 'Escribe tu contraseña.';
  } else if (mode === 'register' && password.length < MIN_PASSWORD) {
    errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`;
  }

  if (mode === 'register' && password && confirm !== password) {
    errors.confirm = 'Las contraseñas no coinciden.';
  }

  return errors;
}

/**
 * Ventana de inicio de sesión y registro. Autentica solo contra el servicio
 * configurado en VITE_API_AUTH_URL (ver authService.js); sin él valida el
 * formulario e informa de que las cuentas aún no están disponibles.
 */
export default function AuthModal({
  isOpen,
  initialMode = 'login',
  onClose,
  onAuthSuccess,
}) {
  const [mode, setMode] = useState(initialMode);
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);
  const returnFocus = useRef(null);
  const ids = useId();

  // Al abrir: modo pedido, formulario limpio, foco en el primer campo,
  // página sin desplazamiento. Al cerrar: el foco vuelve al botón.
  useEffect(() => {
    if (!isOpen) return undefined;

    returnFocus.current = document.activeElement;
    setMode(initialMode);
    setErrors({});
    setFormError('');
    setValues(current => ({ ...current, password: '', confirm: '' }));

    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => firstFieldRef.current?.focus());

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      if (returnFocus.current instanceof HTMLElement) {
        returnFocus.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen, initialMode]);

  // Escape cierra; Tab no sale de la ventana.
  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKey(event) {
      if (event.key === 'Escape') {
        onClose?.();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [href]'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener('keydown', handleKey);

    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function switchMode(next) {
    setMode(next);
    setErrors({});
    setFormError('');
    requestAnimationFrame(() => firstFieldRef.current?.focus());
  }

  function update(field) {
    return event => {
      setValues(current => ({ ...current, [field]: event.target.value }));
      if (errors[field]) setErrors(current => ({ ...current, [field]: undefined }));
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const found = validate(mode, values);
    setErrors(found);

    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      dialogRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setSubmitting(true);

    try {
      const session = await authenticate(mode, {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      setValues({ name: '', email: '', password: '', confirm: '' });
      onAuthSuccess?.(session);
      onClose?.();
    } catch (error) {
      setFormError(error.message || 'No se pudo completar la solicitud.');
    } finally {
      setSubmitting(false);
    }
  }

  const field = (name, label, props) => {
    const errorId = `${ids}-${name}-error`;

    return (
      <label className="pj-auth-field">
        <span>{label}</span>
        <input
          name={name}
          value={values[name]}
          onChange={update(name)}
          aria-invalid={errors[name] ? 'true' : undefined}
          aria-describedby={errors[name] ? errorId : undefined}
          {...props}
        />
        {errors[name] && (
          <small className="pj-auth-field-error" id={errorId}>
            {errors[name]}
          </small>
        )}
      </label>
    );
  };

  const isRegister = mode === 'register';

  return (
    <div className="pj-auth-backdrop" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="pj-auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${ids}-title`}
        onMouseDown={event => event.stopPropagation()}
      >
        <div className="pj-auth-top">
          <div className="pj-auth-tabs" role="group" aria-label="Tipo de acceso">
            <button
              type="button"
              aria-pressed={!isRegister}
              className={`pj-auth-tab${isRegister ? '' : ' is-active'}`}
              onClick={() => switchMode('login')}
            >
              <LogIn size={16} aria-hidden="true" />
              Iniciar sesión
            </button>

            <button
              type="button"
              aria-pressed={isRegister}
              className={`pj-auth-tab${isRegister ? ' is-active' : ''}`}
              onClick={() => switchMode('register')}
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

        <h2 id={`${ids}-title`} className="pj-auth-heading">
          {isRegister ? 'Crea tu cuenta en Drobot' : 'Bienvenido de nuevo'}
        </h2>
        <p className="pj-auth-sub">
          {isRegister
            ? 'Regístrate para publicar tus proyectos en la galería de la comunidad.'
            : 'Accede con tu cuenta para gestionar tus proyectos.'}
        </p>

        {!authConfigured && (
          <p className="pj-auth-notice" role="note">
            <Info size={16} aria-hidden="true" />
            {AUTH_NOT_CONFIGURED}
          </p>
        )}

        <form className="pj-auth-form" onSubmit={handleSubmit} noValidate>
          {isRegister &&
            field('name', 'Nombre completo', {
              ref: firstFieldRef,
              type: 'text',
              autoComplete: 'name',
              placeholder: 'Tu nombre',
            })}

          {field('email', 'Correo electrónico', {
            ref: isRegister ? undefined : firstFieldRef,
            type: 'email',
            autoComplete: 'email',
            inputMode: 'email',
            placeholder: 'correo@ejemplo.com',
          })}

          {field('password', 'Contraseña', {
            type: 'password',
            autoComplete: isRegister ? 'new-password' : 'current-password',
            placeholder: isRegister ? `Mínimo ${MIN_PASSWORD} caracteres` : '••••••••',
          })}

          {isRegister &&
            field('confirm', 'Confirmar contraseña', {
              type: 'password',
              autoComplete: 'new-password',
              placeholder: 'Repite la contraseña',
            })}

          {formError && (
            <p className="pj-auth-error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="pj-auth-submit" disabled={submitting}>
            {submitting ? 'Procesando…' : isRegister ? 'Crear cuenta' : 'Entrar'}
          </button>

          <p className="pj-auth-switch">
            {isRegister ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
            >
              {isRegister ? 'Inicia sesión' : 'Regístrate'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
