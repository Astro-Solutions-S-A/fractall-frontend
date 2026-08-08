'use client';
import type { Control } from 'react-hook-form';
import { useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUbicacionCascada } from '@/hooks/use-ubicacion-cascada';
import type { ClienteFormValues } from '@/components/dominio/formulario-cliente';

interface BloqueUbicacionProps {
  control: Control<ClienteFormValues>;
}

export function BloqueUbicacion({ control }: BloqueUbicacionProps) {
  const { watch, setValue } = useFormContext<ClienteFormValues>();
  const codigoProvincia = watch('codigoProvincia') ?? '';
  const canton = watch('canton') ?? '';

  const { provincias, cantones, distritos } = useUbicacionCascada(codigoProvincia, canton);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Bloque de ubicación: deben completarse los cuatro campos juntos, o ninguno.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={control}
          name="codigoProvincia"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Provincia</FormLabel>
              <Select
                value={field.value ?? ''}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue('canton', '');
                  setValue('distrito', '');
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccioná una provincia" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {provincias.map((p) => (
                    <SelectItem key={p.codigo} value={p.codigo}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="canton"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cantón</FormLabel>
              <Select
                value={field.value ?? ''}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue('distrito', '');
                }}
                disabled={!codigoProvincia}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        codigoProvincia ? 'Seleccioná un cantón' : 'Elegí primero una provincia'
                      }
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {cantones.map((c) => (
                    <SelectItem key={c.codigo} value={c.codigo}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="distrito"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Distrito</FormLabel>
              <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={!canton}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={canton ? 'Seleccioná un distrito' : 'Elegí primero un cantón'}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {distritos.map((d) => (
                    <SelectItem key={d.codigo} value={d.codigo}>
                      {d.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
