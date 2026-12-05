import { useCallback, useEffect, useState } from 'react';

// Proyectos guardados EN ESTE NAVEGADOR (localStorage). No hay cuentas de
// usuario: la lista no se sincroniza entre dispositivos y la interfaz lo
// indica así. Solo se guardan los slugs, nunca copias de los datos, para
// que los cambios de data/proyectos.js se vean siempre.
const STORAGE_KEY = 'drobot_proyectos_guardados_v1';

function readSaved() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');

    return Array.isArray(parsed)
      ? parsed.filter(slug => typeof slug === 'string')
      : [];
  } catch {
    return [];
  }
}

export function useSavedProjects() {
  const [saved, setSaved] = useState(readSaved);
  // false si el navegador no permite guardar (modo privado estricto,
  // cuota llena): el botón deja de indicar un guardado que no ocurrió.
  const [available, setAvailable] = useState(true);

  // Otras pestañas del mismo navegador.
  useEffect(() => {
    const sync = event => {
      if (event.key === STORAGE_KEY) setSaved(readSaved());
    };

    window.addEventListener('storage', sync);

    return () => window.removeEventListener('storage', sync);
  }, []);

  const toggle = useCallback(slug => {
    const current = readSaved();
    const next = current.includes(slug)
      ? current.filter(item => item !== slug)
      : [...current, slug];

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaved(next);
    } catch {
      // No se guardó: el estado visible no cambia.
      setAvailable(false);
    }
  }, []);

  return { saved, toggle, available };
}
