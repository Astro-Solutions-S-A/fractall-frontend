'use client';
import { useState } from 'react';
import { Check, Copy } from '@phosphor-icons/react';

export function BotonCopiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // clipboard API no disponible
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="ml-1.5 text-grafito hover:text-cosecha transition-colors align-middle"
      title="Copiar al portapapeles"
      aria-label="Copiar clave numérica"
    >
      {copiado ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}
