'use client';
import { useState, useTransition, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/lib/hooks/use-debounce';

interface FiltrosClienteProps {
  q?: string;
}

export function FiltrosCliente({ q }: FiltrosClienteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [valor, setValor] = useState(q ?? '');

  const debouncedValor = useDebounce(valor, 350);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedValor.trim()) {
      params.set('q', debouncedValor.trim());
    }
    // Reset cursors when search changes
    params.delete('cursors');

    startTransition(() => {
      const qs = params.toString();
      router.push(`${pathname}${qs ? `?${qs}` : ''}`);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValor]);

  return (
    <div className="max-w-sm">
      <Input
        type="search"
        placeholder="Buscar por nombre o identificación..."
        value={valor}
        onChange={(e) => setValor(e.target.value)}
      />
    </div>
  );
}
