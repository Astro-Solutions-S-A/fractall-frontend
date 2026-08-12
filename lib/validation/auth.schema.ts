import { z } from 'zod';

export const registroSchema = z.object({
  nombre: z.string().min(1).max(255),
  email: z.string().email().max(255),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .max(72)
    .regex(/[A-Z]/, 'Debe contener al menos una mayúscula')
    .regex(/[0-9]/, 'Debe contener al menos un número')
    .regex(/[^a-zA-Z0-9]/, 'Debe contener al menos un carácter especial'),
  razonSocial: z.string().min(1).max(255),
  activarMfa: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

export const mfaCodigoSchema = z.object({
  codigo: z.string().regex(/^\d{6}$/),
});

export const restablecerPasswordSchema = z.object({
  token: z.string().min(1),
  nuevaPassword: z.string().min(8).max(72),
});

export const recuperarPasswordSchema = z.object({ email: z.string().email('Email inválido') });
export const reenviarVerificacionSchema = z.object({ email: z.string().min(1) });
