# Páginas y Rutas — FRACTALL

> Documento complementario a `frontend-arquitectura.md` y `frontend-disenno.md`. Registra el inventario de pantallas sobre el App Router de Next.js, mapeado contra los endpoints de `endpoints-faltantes-frontend.md`. Referencias de sección (ej. "sección 3.2") apuntan al documento de arquitectura de backend.

---

## 1. Estructura de rutas

```
app/
├── (auth)/                          ← layout sin sidebar, público
│   ├── login/
│   ├── registro/
│   ├── verificar-email/             ← lee ?token= de la URL
│   ├── recuperar-password/
│   ├── restablecer-password/        ← lee ?token= de la URL
│   ├── seleccionar-tenant/          ← solo si login devuelve 2+ empresas
│   └── mfa/
│       ├── enrolar/                 ← solo la primera vez que ADMIN_EMPRESA hace login
│       └── verificar/               ← login subsecuente si MFA ya está habilitado
│
├── (app)/                           ← layout protegido: sidebar + topbar con selector de tenant
│   ├── dashboard/                   ← redirige a /facturas o resumen simple
│   ├── empresa/                     ← GET/PATCH /empresa, certificado, credenciales Hacienda
│   ├── productos/
│   │   ├── page.tsx                 ← listado (GET /catalogo/productos)
│   │   ├── nuevo/                   ← alta con buscador CABYS (GET /catalogo/cabys)
│   │   └── [id]/                    ← detalle + edición
│   ├── clientes/
│   │   ├── page.tsx                 ← listado (GET /catalogo/clientes)
│   │   ├── nuevo/
│   │   └── [id]/
│   │       └── exoneraciones/       ← CRUD de cliente_exoneracion, anidado al detalle
│   ├── facturas/
│   │   ├── page.tsx                 ← listado con filtros (estado, cliente, fecha)
│   │   ├── nueva/                   ← wizard: cliente → líneas → medios de pago → confirmar
│   │   └── [id]/                    ← detalle: estado, descarga PDF/XML, botón reenviar
│   └── perfil/                      ← cambio de contraseña, estado de MFA propio
│
└── api/                             ← Route Handlers (BFF) — proxy autenticado hacia el backend
    ├── auth/[...]/route.ts
    ├── facturas/[...]/route.ts
    ├── catalogo/[...]/route.ts
    └── empresa/[...]/route.ts
```

`middleware.ts` verifica solo la **presencia** de la cookie de sesión (no su validez — eso lo hace el backend en cada llamada) y redirige a `/login` si falta, protegiendo todo el grupo `(app)`.

---

## 2. Detalle por pantalla

### 2.1 Grupo `(auth)` — público

| Pantalla | Endpoint(s) | Notas |
|---|---|---|
| `login` | `POST /auth/login` | Bifurca: si una sola empresa → JWT directo → `dashboard`. Si 2+ → `seleccionar-tenant`. Si MFA habilitado → `mfa/verificar`. |
| `registro` | `POST /auth/registro` | Registro transaccional: usuario + empresa + `ADMIN_EMPRESA` en un solo paso (sección 3.1). |
| `verificar-email` | `GET /auth/verificar-email?token=` | Sin formulario — ejecuta la verificación al cargar la página desde el link del correo. |
| `recuperar-password` | `POST /auth/recuperar-password` | Solo pide email. Mismo límite de tasa que reenvío de verificación (sección 3.1). |
| `restablecer-password` | `POST /auth/restablecer-password` | Lee `?token=` de la URL; pide nueva contraseña. |
| `seleccionar-tenant` | `GET /auth/mis-empresas` + `POST /auth/seleccionar-tenant` | Solo alcanzable con el token de alcance mínimo emitido por login (sección 3.2). |
| `mfa/enrolar` | `POST /auth/mfa/enrolar` + `POST /auth/mfa/confirmar` | Obligatorio para `ADMIN_EMPRESA` en su primer login (sección 3.3). Muestra QR + campo de confirmación de código. |
| `mfa/verificar` | `POST /auth/mfa/verificar` | Login subsecuente, una vez MFA ya está enrolado. |

### 2.2 Grupo `(app)` — protegido

#### `dashboard`
Redirección simple a `/facturas` en la v1 — no se construye un resumen/analítica dedicado todavía; no hay endpoint de métricas agregadas en el alcance actual.

#### `empresa`
| Elemento | Endpoint(s) |
|---|---|
| Formulario de datos fiscales | `GET /empresa`, `PATCH /empresa` |
| Indicador de estado (badge de máquina de estados) | Campo `status` de `GET /empresa` — renderizado literal, no recalculado en el frontend (la lógica ya vive en el trigger de base de datos, sección 4.1). |
| Carga de certificado `.p12` + PIN | `POST /empresa/certificado` |
| Configuración de credenciales Hacienda (sandbox) | `POST /empresa/credenciales-hacienda` |

#### `productos`
| Pantalla | Endpoint(s) |
|---|---|
| Listado | `GET /catalogo/productos?activo=&cursor=&limit=` — paginación con controles "Anterior/Siguiente" (ver `frontend-arquitectura.md`, sección 4.1). |
| Alta | `POST /catalogo/productos` + buscador CABYS en vivo (`GET /catalogo/cabys?q=`) — sin fallback genérico, el campo `codigo_cabys` es obligatorio a nivel de motor (sección 4.10). |
| Detalle/edición | `GET /catalogo/productos/{id}`, `PATCH /catalogo/productos/{id}` |

#### `clientes`
| Pantalla | Endpoint(s) |
|---|---|
| Listado | `GET /catalogo/clientes?q=&cursor=&limit=` |
| Alta | `POST /catalogo/clientes` — con bloque condicional de ubicación (todo o nada, sección 4.11). |
| Detalle/edición | `GET /catalogo/clientes/{id}`, `PATCH /catalogo/clientes/{id}` |
| Exoneraciones (anidado) | `GET/POST /catalogo/clientes/{clienteId}/exoneraciones`, `POST /catalogo/exoneraciones/{id}/desactivar` — data maestra ligada al cliente, ciclo de vida independiente de la factura (sección 4.15). |

#### `facturas`
| Pantalla | Endpoint(s) |
|---|---|
| Listado | `GET /facturas?estado=&clienteId=&desde=&hasta=&cursor=&limit=` |
| Creación (wizard) | `POST /facturas` — pasos: selección de cliente (con exoneración activa si aplica) → líneas de producto → medios de pago/otros cargos → confirmación. |
| Detalle | `GET /facturas/{id}` — estado del ciclo `GENERADO → FIRMADO → ENVIADO → ACEPTADO/RECHAZADO` (más `ERROR` cuando el envío falla), `codigoRespuesta`/`mensajeRespuesta` en caso de rechazo o error. |
| Descarga de entregables | `GET /facturas/{id}/pdf`, `GET /facturas/{id}/xml/factura`, `GET /facturas/{id}/xml/respuesta` |
| Reenvío | `POST /facturas/{id}/reenviar` — botón visible solo si `reenviable = true` (calculado por el backend, ADR-055/ADR-056; el frontend no replica la regla), gatillado por `<ConPermiso codigo="factura.reenviar">`. |

#### `perfil`
| Elemento | Endpoint(s) |
|---|---|
| Datos de usuario, empresa activa, permisos | `GET /auth/perfil` |
| Cierre de sesión | `POST /auth/logout` (con opción `todasLasSesiones`) |

---

## 3. Fuera de alcance de la v1 del frontend

Consistente con lo ya definido como fuera de alcance de Release 1 en el backend (sección 8.2 del documento de arquitectura):

- Invitación de usuarios adicionales a una empresa (el modelo `usuario_empresa` N:N ya lo soporta, pero no hay pantalla).
- Nota de Crédito, Nota de Débito, Tiquete Electrónico.
- Activación de ambiente `PRODUCCION` (Release 1 opera exclusivamente en `SANDBOX`).
- Dashboard analítico/reportes — no hay endpoint de métricas agregadas todavía.

---

## 4. Pendiente de decidir

- [ ] ¿El wizard de creación de factura mantiene su estado en memoria local (perdido al recargar) o se persiste parcialmente (ej. `localStorage` de borrador, o un endpoint de "factura en progreso")? No decidido todavía — recomendación pendiente de plantear.
- [ ] ¿La pantalla de `dashboard` amerita, a futuro, algún resumen mínimo (ej. conteo de facturas por estado del mes actual) aunque no haya endpoint agregado hoy, o se difiere por completo a una fase posterior?
