'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ExoneracionVigenteItem } from '../reducer';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface SelectorExoneracionProps {
  exoneraciones: ExoneracionVigenteItem[];
  value: string | null;
  onChange: (id: string | null) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const NINGUNA = '__ninguna__';

export function SelectorExoneracion({
  exoneraciones,
  value,
  onChange,
}: SelectorExoneracionProps) {
  if (exoneraciones.length === 0) return null;

  function handleChange(val: string) {
    onChange(val === NINGUNA ? null : val);
  }

  return (
    <Select value={value ?? NINGUNA} onValueChange={handleChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Sin exoneración" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NINGUNA}>Sin exoneración</SelectItem>
        {exoneraciones.map((ex) => (
          <SelectItem key={ex.id} value={ex.id}>
            {ex.descripcion}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
