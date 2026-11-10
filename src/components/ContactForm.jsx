import { useId, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  CircleAlert,
  FileText,
  Image as ImageIcon,
  Info,
  Upload,
  X,
} from 'lucide-react';

import { content } from '../data/content';
import './ContactForm.css';

/*
 * Formulario de contacto SIN integración de envío.
 * No hace peticiones de red: valida en el navegador y, si todo es correcto,
 * informa de que el mensaje NO se ha enviado. El archivo adjunto solo se
 * conserva en memoria del navegador mientras la página está abierta.
 */

// Asuntos: las siete líneas de servicio actuales y «Otro».
const SUBJECTS = [...content.services.map(service => service.title), 'Otro'];

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const FILE_TYPES = {
  pdf: ['application/pdf'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  png: ['image/png'],
  webp: ['image/webp'],
};
const ACCEPT = [
  ...Object.keys(FILE_TYPES).map(ext => `.${ext}`),
  ...new Set(Object.values(FILE_TYPES).flat()),
].join(',');

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i;

const LOCAL_ONLY_MESSAGE =
  'El formulario está preparado, pero todavía no está conectado a un servicio de recepción. Tu mensaje y tus archivos no se han enviado.';

const INITIAL = {
  name: '',
  email: '',
  subject: '',
  company: '',
  role: '',
  message: '',
};

// Orden de los campos para llevar el foco al primer error.
const ORDER = ['name', 'email', 'subject', 'company', 'role', 'message', 'file'];

const RULES = {
  name: value => (value.trim() ? '' : 'Escribe tu nombre completo.'),
  email: value => {
    if (!value.trim()) return 'Escribe tu correo electrónico.';
    return EMAIL_RE.test(value.trim())
      ? ''
      : 'Escribe un correo válido, por ejemplo nombre@empresa.com.';
  },
  subject: value => (value ? '' : 'Selecciona un asunto.'),
  message: value =>
    value.trim() ? '' : 'Describe brevemente tu proyecto o solicitud.',
};

function validateFile(file) {
  const ext = file.name.includes('.')
    ? file.name.split('.').pop().toLowerCase()
    : '';
  const allowed = FILE_TYPES[ext];

  // La extensión es obligatoria; el tipo MIME, si el navegador lo indica,
  // debe coincidir con ella.
  if (!allowed || (file.type && !allowed.includes(file.type))) {
    return 'Formato no admitido. Adjunta un PDF, JPG, JPEG, PNG o WEBP.';
  }

  if (file.size > MAX_FILE_BYTES) {
    return `El archivo pesa ${formatSize(file.size)}. El máximo es 10 MB.`;
  }

  if (file.size === 0) return 'El archivo está vacío.';

  return '';
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.0', '')} MB`;
}

function validateAll(values) {
  const errors = {};

  Object.entries(RULES).forEach(([field, rule]) => {
    const error = rule(values[field]);
    if (error) errors[field] = error;
  });

  return errors;
}

function FieldError({ id, children }) {
  if (!children) return null;

  return (
    <p className="cf-error" id={id}>
      <CircleAlert size={16} aria-hidden="true" />
      {children}
    </p>
  );
}

export default function ContactForm() {
  const uid = useId();
  const ids = Object.fromEntries(
    [...ORDER, 'fileHint', 'status', 'summary'].map(key => [key, `${uid}-${key}`])
  );

  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [attempted, setAttempted] = useState(false);
  // idle → invalid (hay errores) | local (validado, sin enviar)
  const [status, setStatus] = useState('idle');

  const formRef = useRef(null);
  const fileInputRef = useRef(null);
  const statusRef = useRef(null);

  const errorCount =
    Object.keys(errors).length + (fileError ? 1 : 0);

  function resetStatus() {
    if (status === 'local') setStatus('idle');
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setValues(previous => ({ ...previous, [name]: value }));
    resetStatus();

    // Un error ya visible se actualiza mientras se corrige.
    if (errors[name] && RULES[name]) {
      setErrors(previous => {
        const next = { ...previous };
        const error = RULES[name](value);

        if (error) next[name] = error;
        else delete next[name];

        return next;
      });
    }
  }

  // Al salir de un campo se valida si ya tiene contenido o tras un intento
  // de envío; recorrer el formulario con Tab no produce errores.
  function handleBlur(event) {
    const { name, value } = event.target;

    if (!RULES[name] || (!value.trim() && !attempted)) return;

    setErrors(previous => {
      const next = { ...previous };
      const error = RULES[name](value);

      if (error) next[name] = error;
      else delete next[name];

      return next;
    });
  }

  function selectFile(selected) {
    resetStatus();

    if (!selected) return;

    const error = validateFile(selected);

    if (error) {
      setFile(null);
      setFileError(error);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFile(selected);
    setFileError('');
  }

  function removeFile() {
    setFile(null);
    setFileError('');
    resetStatus();

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.focus();
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files?.[0] ?? null);
  }

  function handleSubmit(event) {
    // Sin integración: nunca se envía nada a ningún servidor.
    event.preventDefault();

    const nextErrors = validateAll(values);

    setAttempted(true);
    setErrors(nextErrors);

    const invalid = ORDER.filter(field =>
      field === 'file' ? Boolean(fileError) : Boolean(nextErrors[field])
    );

    if (invalid.length > 0) {
      setStatus('invalid');
      formRef.current
        ?.querySelector(`[data-field="${invalid[0]}"]`)
        ?.focus();
      return;
    }

    setStatus('local');
    // Se espera al siguiente pintado para que el aviso ya exista.
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  // Atributos comunes de accesibilidad para cada campo.
  function fieldProps(field, extraDescribedBy) {
    const describedBy = [extraDescribedBy, errors[field] && ids[field] + '-error']
      .filter(Boolean)
      .join(' ');

    return {
      id: ids[field],
      name: field,
      'data-field': field,
      value: values[field],
      onChange: handleChange,
      onBlur: handleBlur,
      'aria-invalid': errors[field] ? 'true' : undefined,
      'aria-describedby': describedBy || undefined,
    };
  }

  const FileIcon = file?.type === 'application/pdf' ? FileText : ImageIcon;

  return (
    <form
      ref={formRef}
      className="cf"
      noValidate
      onSubmit={handleSubmit}
      aria-describedby={ids.summary}
    >
      <p className="cf-required-note" id={ids.summary}>
        Los campos marcados con <span aria-hidden="true">*</span>
        <span className="cf-sr"> asterisco</span> son obligatorios.
      </p>

      <div className="cf-row">
        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.name}>
            Nombre completo <span className="cf-req" aria-hidden="true">*</span>
          </label>
          <input
            {...fieldProps('name')}
            className="cf-input"
            type="text"
            autoComplete="name"
            maxLength={120}
            required
            placeholder="Nombre y apellidos"
          />
          <FieldError id={`${ids.name}-error`}>{errors.name}</FieldError>
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.email}>
            Correo electrónico <span className="cf-req" aria-hidden="true">*</span>
          </label>
          <input
            {...fieldProps('email')}
            className="cf-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={160}
            required
            placeholder="nombre@empresa.com"
          />
          <FieldError id={`${ids.email}-error`}>{errors.email}</FieldError>
        </div>
      </div>

      <div className="cf-field">
        <label className="cf-label" htmlFor={ids.subject}>
          Asunto <span className="cf-req" aria-hidden="true">*</span>
        </label>
        <div className="cf-select">
          <select {...fieldProps('subject')} className="cf-input" required>
            <option value="" disabled>
              Selecciona una línea de servicio
            </option>
            {SUBJECTS.map(subject => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          <ChevronDown className="cf-select-icon" size={20} aria-hidden="true" />
        </div>
        <FieldError id={`${ids.subject}-error`}>{errors.subject}</FieldError>
      </div>

      <div className="cf-row">
        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.company}>
            Empresa <span className="cf-opt">(opcional)</span>
          </label>
          <input
            {...fieldProps('company')}
            className="cf-input"
            type="text"
            autoComplete="organization"
            maxLength={120}
            placeholder="Nombre de la organización"
          />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.role}>
            Cargo <span className="cf-opt">(opcional)</span>
          </label>
          <input
            {...fieldProps('role')}
            className="cf-input"
            type="text"
            autoComplete="organization-title"
            maxLength={120}
            placeholder="Puesto o función"
          />
        </div>
      </div>

      <div className="cf-field">
        <label className="cf-label" htmlFor={ids.message}>
          Mensaje <span className="cf-req" aria-hidden="true">*</span>
        </label>
        <textarea
          {...fieldProps('message')}
          className="cf-input cf-textarea"
          rows={6}
          maxLength={3000}
          required
          placeholder="Describe tu proyecto o solicitud: objetivo, lugar, fechas o cualquier detalle útil."
        />
        <FieldError id={`${ids.message}-error`}>{errors.message}</FieldError>
      </div>

      {/* Archivo opcional: solo se selecciona en el navegador, no se sube. */}
      <div className="cf-field">
        <span className="cf-label" id={`${ids.file}-label`}>
          Archivo adjunto <span className="cf-opt">(opcional)</span>
        </span>

        <input
          ref={fileInputRef}
          id={ids.file}
          className="cf-file-input"
          type="file"
          accept={ACCEPT}
          data-field="file"
          aria-labelledby={`${ids.file}-label ${ids.file}-action`}
          aria-describedby={[ids.fileHint, fileError && `${ids.file}-error`]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={fileError ? 'true' : undefined}
          onChange={event => selectFile(event.target.files?.[0] ?? null)}
        />

        <label
          htmlFor={ids.file}
          className={[
            'cf-drop',
            dragging && 'is-dragging',
            fileError && 'is-invalid',
          ].filter(Boolean).join(' ')}
          onDragOver={event => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span className="cf-drop-icon" aria-hidden="true">
            <Upload size={20} />
          </span>
          <span className="cf-drop-text">
            <strong id={`${ids.file}-action`}>
              {file ? 'Cambiar archivo' : 'Seleccionar archivo'}
            </strong>
            <span id={ids.fileHint}>
              PDF, JPG, JPEG, PNG o WEBP · Máximo 10 MB
            </span>
          </span>
        </label>

        {file && (
          <div className="cf-file">
            <FileIcon className="cf-file-icon" size={20} aria-hidden="true" />
            <span className="cf-file-name" title={file.name}>
              {file.name}
            </span>
            <span className="cf-file-size">{formatSize(file.size)}</span>
            <button
              type="button"
              className="cf-file-remove"
              onClick={removeFile}
              aria-label={`Quitar el archivo ${file.name}`}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        )}

        <FieldError id={`${ids.file}-error`}>{fileError}</FieldError>
      </div>

      <div className="cf-actions">
        <button type="submit" className="cf-submit">
          Enviar
          <ArrowUpRight size={20} aria-hidden="true" />
        </button>

        {status === 'invalid' && errorCount > 0 && (
          <p className="cf-summary" role="alert">
            <CircleAlert size={18} aria-hidden="true" />
            {errorCount === 1
              ? 'Revisa el campo marcado.'
              : `Revisa los ${errorCount} campos marcados.`}
          </p>
        )}
      </div>

      {/* Estado local: el formulario es válido, pero NO se ha enviado. */}
      <div className="cf-status-region" aria-live="polite">
        {status === 'local' && (
          <div
            ref={statusRef}
            id={ids.status}
            className="cf-status"
            tabIndex={-1}
          >
            <Info className="cf-status-icon" size={22} aria-hidden="true" />
            <div>
              <p className="cf-status-title">
                Validado en este navegador · Sin enviar
              </p>
              <p>{LOCAL_ONLY_MESSAGE}</p>
            </div>
          </div>
        )}
      </div>

      <p className="cf-note">
        <Info size={16} aria-hidden="true" />
        <span>
          Integración pendiente: este formulario todavía no envía mensajes ni
          archivos. Mientras tanto, puedes escribirnos por{' '}
          <a
            href={content.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>{' '}
          o{' '}
          <a
            href={content.socials.facebook}
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </a>
          .
        </span>
      </p>
    </form>
  );
}
