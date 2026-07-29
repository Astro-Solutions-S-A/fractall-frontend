import { z } from 'zod';

export const datosFiscalesSchema = z.object({
  razonSocial: z.string().max(255),
  nombreComercial: z.string().max(255).optional(),
  numeroIdentificacion: z.string().max(20),
  tipoIdentificacion: z.enum(['01', '02', '03', '04']),
  codigoActividad: z.string().length(6),
  codigoProvincia: z.string().length(1),
  canton: z.string().max(2),
  distrito: z.string().max(2),
  barrio: z.string().max(100).optional(),
  otrasSenas: z.string().min(5).max(300), // min 5: refleja trigger fn_actualizar_status_empresa
  telefono: z.string().max(20).optional(),
  email: z.string().email().max(255).optional(),
});

export const cargarCertificadoSchema = z.object({
  certificado: z.instanceof(File),
  pin: z.string().min(1, 'El PIN es obligatorio para poder firmar comprobantes con este certificado'),
});

export const credencialHaciendaSchema = z.object({
  usuarioHacienda: z.string().max(255).min(1),
  password: z.string().min(1),
});
