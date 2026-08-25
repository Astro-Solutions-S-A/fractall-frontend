'use server';
import { revalidatePath } from 'next/cache';
import {
  actualizarDatosFiscales,
  cargarCertificado,
  configurarCredenciales,
  cambiarAmbiente,
  fijarConsecutivo,
} from '@/lib/api/empresa';
import type {
  EmpresaError,
  AmbienteHacienda,
  ConfigurarCredencialesInput,
  FijarConsecutivoInput,
} from '@/lib/api/empresa';
import type { DatosFiscalesFormValues } from './formulario-datos-fiscales';

export type ActionResult = { error: EmpresaError } | undefined | void;

function nullIfEmpty(val?: string): string | undefined {
  if (!val || val.trim() === '') return undefined;
  return val.trim();
}

export async function accionActualizarDatosFiscales(
  values: DatosFiscalesFormValues
): Promise<ActionResult> {
  const resultado = await actualizarDatosFiscales({
    razonSocial: nullIfEmpty(values.razonSocial),
    nombreComercial: nullIfEmpty(values.nombreComercial),
    numeroIdentificacion: nullIfEmpty(values.numeroIdentificacion),
    tipoIdentificacion: nullIfEmpty(values.tipoIdentificacion),
    codigoActividad: nullIfEmpty(values.codigoActividad),
    codigoProvincia: nullIfEmpty(values.codigoProvincia),
    canton: nullIfEmpty(values.canton),
    distrito: nullIfEmpty(values.distrito),
    barrio: nullIfEmpty(values.barrio),
    otrasSenas: nullIfEmpty(values.otrasSenas),
    telefono: nullIfEmpty(values.telefono),
    email: nullIfEmpty(values.email),
  });

  if (!resultado.ok) return { error: resultado.error };

  revalidatePath('/empresa');
}

export async function accionCargarCertificado(
  formData: FormData
): Promise<ActionResult> {
  const resultado = await cargarCertificado(formData);

  if (!resultado.ok) return { error: resultado.error };

  revalidatePath('/empresa');
}

export async function accionConfigurarCredenciales(
  values: ConfigurarCredencialesInput
): Promise<ActionResult> {
  const resultado = await configurarCredenciales({
    ambiente: values.ambiente,
    usuarioHacienda: values.usuarioHacienda.trim(),
    password: values.password,
  });

  if (!resultado.ok) return { error: resultado.error };

  revalidatePath('/empresa');
}

export async function accionCambiarAmbiente(
  ambiente: AmbienteHacienda
): Promise<ActionResult> {
  const resultado = await cambiarAmbiente(ambiente);

  if (!resultado.ok) return { error: resultado.error };

  revalidatePath('/empresa');
}

export async function accionFijarConsecutivo(
  input: FijarConsecutivoInput
): Promise<ActionResult> {
  const resultado = await fijarConsecutivo(input);

  if (!resultado.ok) return { error: resultado.error };

  revalidatePath('/empresa');
}
