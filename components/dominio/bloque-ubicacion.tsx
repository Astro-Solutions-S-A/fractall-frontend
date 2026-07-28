'use client';
import type { Control } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { ClienteFormValues } from '@/components/dominio/formulario-cliente';

interface BloqueUbicacionProps {
  control: Control<ClienteFormValues>;
}

export function BloqueUbicacion({ control }: BloqueUbicacionProps) {
  return (
    <div className="space-y-4">
      <FormDescription>
        Bloque de ubicación: deben completarse los cuatro campos juntos, o ninguno.
      </FormDescription>

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={control}
          name="codigoProvincia"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Provincia (código)</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: 1"
                  maxLength={1}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="canton"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cantón (código)</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: 01"
                  maxLength={2}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="distrito"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Distrito (código)</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: 01"
                  maxLength={2}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="otrasSenas"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Otras señas</FormLabel>
              <FormControl>
                <Input
                  placeholder="Dirección exacta"
                  maxLength={300}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
