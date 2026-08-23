# Frontend — Release 2 (Nota de Crédito, Nota de Débito, Tiquete Electrónico)

> Documento complementario a `plan-fases-release-2.md` (que define las reglas de negocio y el porqué) y a `frontend-paginas.md`/`frontend-arquitectura.md` (que definen la estructura general del frontend). Este documento es el contrato de API verificado contra el backend real en `main` (`036e6ef`) — no contra lo planeado, contra lo implementado. Cada decisión acá tiene su commit o su clase como evidencia.

---

## 1. Endpoints — tabla resumen

| Endpoint | operationId | Request | Response |
|---|---|---|---|
| `POST /notas-credito` | `crearNotaCredito` | `CrearNotaCreditoRequest` | `FacturaResponse` (201) |
| `POST /notas-debito` | `crearNotaDebito` | `CrearNotaDebitoRequest` | `FacturaResponse` (201) |
| `POST /tiquetes` | `crearTiquete` | `CrearTiqueteRequest` | `FacturaResponse` (201) |
| `GET /facturas` | (existente) | + query param `tipoComprobante` (nuevo) | `FacturaResumenResponse[]` |
| `GET /facturas/{id}`, `/pdf`, `/xml/factura`, `/xml/respuesta`, `POST /facturas/{id}/reenviar` | (existentes, sin cambios) | — | — |

**No hay endpoints de lectura nuevos.** Una NC/ND/Tiquete es una fila `factura` más — el detalle, PDF, XML y reenvío se sirven con los mismos endpoints de `FacturaController` que ya usa Factura. No armes rutas paralelas para esto en el BFF.

---

## 2. El patrón de "2 llamadas" (decisión D-B2) — esto condiciona el diseño del wizard

**Los tres controladores nuevos (`crearNotaCredito`, `crearNotaDebito`, `crearTiquete`) hacen dos llamadas de servicio separadas, no una transacción única:**

```java
FacturaResponse response = notaCreditoDebitoService.crearNotaCredito(request); // commit propio
comprobanteEmisionService.procesarXmlYEnvio(response.comprobanteId());          // llamada separada
return ResponseEntity.status(CREATED).body(response); // el "response" es el de ANTES del envío
```

**Implicación directa:** el `FacturaResponse` que devuelve el `POST` refleja el estado justo después de crear la fila (`estado` probablemente `GENERADO`), **no** el resultado final de Hacienda (`ACEPTADO`/`RECHAZADO`). Aunque `procesarXmlYEnvio` corre de forma síncrona antes de que la respuesta HTTP salga, el objeto `response` ya fue capturado antes de esa llamada — no se refresca.

Esto es exactamente el mismo comportamiento que ya tiene `POST /facturas` (mismo patrón D-B2, documentado como tal en el javadoc de los tres controladores nuevos). **Si el frontend ya maneja esto para la creación de Factura — polling a `GET /facturas/{id}` hasta que `estado` deje de ser `GENERADO`/`ENVIADO` —, reutilizá exactamente ese mismo mecanismo para NC/ND/Tiquete.** No es un caso nuevo, es el mismo caso tres veces. Si el manejo actual para Factura asume (incorrectamente) que el `POST` ya trae el estado final, este es el momento de corregirlo para los cuatro flujos a la vez, no solo para los tres nuevos.

---

## 3. Contrato de request — verificado contra el DTO real, no contra el plan original

### `POST /notas-credito` — `CrearNotaCreditoRequest`

```ts
{
  facturaReferenciaId: string;   // UUID, obligatorio — factura ACEPTADA, tipo 01
  codigoReferencia: string;      // obligatorio, máx 2 chars — catálogo CodigoReferencia
  codigoReferenciaOtro?: string; // obligatorio SOLO si codigoReferencia === '99'
  razon?: string;                // opcional, máx 180 chars
  lineas: {
    lineaFacturaOrigenId: string; // UUID — el campo `id` de una línea en GET /facturas/{id} de la factura origen
    cantidad: number;             // > 0, no puede exceder la cantidad de esa línea origen
  }[]; // mínimo 1
}
```

**No envíes `productoId`, `precioUnitario`, CABYS, impuesto, exoneración ni descuentos por línea** — el backend los copia directamente de la línea origen (`NotaCreditoDebitoService`), nunca los recibe del cliente. El wizard de NC solo necesita mostrarle al usuario las líneas de la factura origen (ya tenés esos datos de `GET /facturas/{id}`) y capturar la cantidad a acreditar por línea seleccionada — no reconstruyas un formulario de producto/precio.

**Tampoco envíes** `moneda`, `tipoCambio`, `condicionVenta`, `plazoCredito`, `medioPago` ni `codigoActividadReceptor` — se heredan siempre de la factura origen (regla 6 del plan). Si el DTO no los declara, un cliente que los mande de todos modos recibe 400 por propiedad JSON desconocida — no fallan silenciosamente, fallan ruidosamente. Bueno para vos: un bug de "mandé un campo de más" se detecta en desarrollo, no en producción.

### `POST /notas-debito` — `CrearNotaDebitoRequest`

```ts
{
  facturaReferenciaId: string;
  codigoReferencia: string;
  codigoReferenciaOtro?: string;
  razon?: string;
  lineas: LineaFacturaItemRequest[]; // MISMO shape que CrearFacturaRequest — desde catálogo, no desde la factura origen
}
```

El wizard de ND **no** se parece al de NC — se parece al de "nueva factura". El usuario selecciona productos del catálogo como si estuviera creando una factura nueva; lo único heredado de la factura origen es el cliente (no editable) y el vínculo de referencia. No hay tope de monto (regla 3 no aplica a ND) — no valides client-side contra el total de la factura origen, sería una validación que no existe del lado del servidor.

### `POST /tiquetes` — `CrearTiqueteRequest`

```ts
{
  clienteId?: string;          // OPCIONAL — venta de mostrador sin receptor
  condicionVenta?: string;     // default '01' (contado) si se omite
  plazoCredito?: number;       // obligatorio si condicionVenta === '02'
  condicionVentaOtros?: string;// obligatorio si condicionVenta === '99'
  totalIvaDevuelto?: number;
  medioPago?: string;          // default '01' (efectivo)
  moneda?: string;             // default 'CRC'
  tipoCambio?: number;         // obligatorio si moneda no es 'CRC' ni 'USD'
  lineas: LineaFacturaItemRequest[]; // mismo shape que Factura
}
```

Es esencialmente el wizard de "nueva factura" con `clienteId` opcional — no un formulario aparte. Si el frontend puede reutilizar componentes del wizard de Factura para esto (selector de productos, cálculo de líneas), hacelo — el backend ya lo trata como una variante, no como un flujo distinto. **No hay `otrosCargos` ni `mediosPago` (lista) en este DTO** — un único medio de pago legado alcanza para el alcance de Fase C; no expongas esos campos en el formulario de Tiquete aunque existan en el de Factura.

---

## 4. Manejo de errores — un gap conocido que te va a doler específicamente acá

`MensajeResponse` (usada en 400/404/409) es texto libre: `{ mensaje: string }`, sin código de error máquina-legible. Ya está documentado como gap abierto en `andamiaje-frontend-sesion-mfa.md` ("`MensajeResponse` field-level error anchoring no implementado") — pero en NC/ND es más relevante todavía porque **hay tres excepciones distintas que devuelven 409 con la misma forma de respuesta**:

| Excepción | Causa | Cómo distinguirla hoy |
|---|---|---|
| `FacturaOrigenNoAceptadaException` | Factura origen no está en estado `ACEPTADO` | Solo por el texto del mensaje |
| `MontoNotaCreditoExcedeOrigenException` | El total de la NC excede el saldo disponible | Solo por el texto del mensaje |
| `ComprobanteNoReenviableException` | (reutilizada de `POST /facturas/{id}/reenviar`) | Solo por el texto del mensaje |

**No construyas lógica de UI que intente parsear el texto de `mensaje` para decidir qué mostrar** — es frágil, se rompe si el texto del backend cambia una palabra. Mostrá el mensaje tal cual viene, como ya hace (presumiblemente) el resto del frontend con `MensajeResponse`. Si en algún momento se resuelve el gap de field-level error anchoring, ahí sí conviene revisar esto — no antes.

---

## 5. Filtro `tipoComprobante` en `GET /facturas` — no estaba en el plan original

Se agregó durante la implementación de Fase B/C (commit `9102c94`, PR #9), fuera de lo que `plan-fases-release-2.md` especificaba. Es un query param opcional (`string`), mismo patrón que `estado`/`clienteId`/`desde`/`hasta` ya existentes. Úsalo para el filtro de tipo de documento en el listado de facturas (`frontend-paginas.md` ya contemplaba este filtro como parte de la Fase D del plan — esto lo hace posible sin trabajo adicional de backend).

`FacturaResumenResponse` ahora también expone `tipoComprobante` por fila — usalo para el badge de tipo de documento en el listado (Factura/NC/ND/Tiquete), y `FacturaResponse.facturaReferenciaId` (nullable) para mostrar el vínculo "corrige a factura X" en el detalle de una NC/ND.

---

## 6. Rutas del frontend — referencia, no repetición

La estructura de rutas (`facturas/[id]/nota-credito/nueva/`, `facturas/[id]/nota-debito/nueva/`, `facturas/tiquetes/nueva/`) ya está definida en la Fase D de `plan-fases-release-2.md` — no se repite acá para no tener dos fuentes de verdad sobre lo mismo. Lo que este documento agrega es el contrato de datos que esas rutas consumen.

---

## 7. Checklist de gaps — para que no quede nada suelto

- [ ] Confirmar que el polling de estado post-creación (sección 2) ya existe para Factura antes de asumir que solo hay que "copiarlo" para NC/ND/Tiquete — si no existe todavía para Factura, es un gap de los cuatro flujos, no de tres.
- [ ] Tipos regenerados vía `openapi-typescript` contra el spec de `main` actual (`crearNotaCredito`/`crearNotaDebito`/`crearTiquete` con operationId explícito ya confirmado en el backend — commit `852cc6e`).
- [ ] Wizard de NC: componente de selección de líneas de la factura origen con cantidad editable — no es el mismo componente que el selector de catálogo de Factura/ND/Tiquete.
- [ ] Wizard de ND y Tiquete: evaluar reutilización directa de componentes del wizard de "nueva factura" (selector de catálogo, cálculo de líneas) antes de construir uno nuevo — el shape del request ya es casi idéntico.
- [ ] Badge de tipo de comprobante en listado (`tipoComprobante` de `FacturaResumenResponse`) y filtro correspondiente en la UI de `GET /facturas`.
- [ ] Vínculo "corrige a factura X" en el detalle de NC/ND, usando `facturaReferenciaId` de `FacturaResponse` (navegable a `/facturas/{facturaReferenciaId}`).
- [ ] Botón "Emitir nota de crédito/débito" en el detalle de factura, visible solo si `estado === 'ACEPTADO'` — ya definido en la Fase D del plan, listar acá solo para checklist de implementación real.
