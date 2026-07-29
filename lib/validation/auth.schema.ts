import { z } from 'zod';

export const registroSchema = z.object({
  nombre: z.string().min(1).max(255),
  email: z.string().email().max(255),
  password: z.string().min(8).max(72),
  razonSocial: z.string().min(1).max(255),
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

export const recuperarPasswordSchema = z.object({ email: z.string().min(1) });
export const reenviarVerificacionSchema = z.object({ email: z.string().min(1) });
