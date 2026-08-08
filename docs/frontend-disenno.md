# Sistema de Diseño — FRACTALL

> Documento complementario a `frontend-arquitectura.md` y `frontend-paginas.md`. Registra las decisiones de identidad visual del frontend. No hay logo ni color de marca previo — este documento define ambos desde cero.

**Personalidad confirmada:** cálida/cercana — dirigida a persona individual y pequeño negocio, deliberadamente menos intimidante que el vocabulario visual típico de trámites fiscales.

---

## 1. Punto de partida — grounding en el sujeto real

"Cálido y cercano" en el contexto de facturación electrónica tiene un enemigo específico: la ansiedad de lo burocrático. Un sello, un timbre fiscal, un formulario gubernamental son objetos que intimidan por asociación. La dirección de diseño no es evitar ese vocabulario — es **tomarlo y suavizarlo**: el sello oficial se convierte en el elemento más amigable de la interfaz, no en el más temido (ver sección 4, elemento de firma).

**Autocrítica aplicada antes de fijar esta dirección:** se descartó explícitamente fondo crema (~`#F4F1EA`) + acento terracota (~`#D97757`) por ser el patrón más repetido que un modelo de IA produce por defecto para "cálido" — sería la respuesta perezosa, no una elegida para este producto. Se descartó también una tipografía serif de alto contraste como display, por ser la otra mitad de ese mismo cliché.

---

## 2. Paleta de color

### 2.1 Base neutra — papel cálido

```
papel     #F5F1E8   — fondo general (hueso cálido)
lino      #FBF9F4   — superficie de tarjetas/inputs
arena     #E2D9C7   — bordes, divisores
tinta     #2B2620   — texto principal (negro cálido, no negro puro)
grafito   #6B6255   — texto secundario
```

### 2.2 Acento de marca

```
cosecha   #B9862F   — ochre/dorado tostado — CTA primario, elementos de marca
musgo     #3F6656   — verde bosque profundo — enlaces, acciones secundarias
```

Deliberadamente evitado el terracota (sobreusado, ver sección 1) y el azul SaaS genérico (`#3B82F6` y variantes).

### 2.3 Estados fiscales — paleta independiente de la de marca

```
aceptado             #3A7D5C   (verde, distinto del musgo de marca)
rechazado            #B54A3F   (rojo-arcilla, no rojo semáforo genérico)
enviado/pendiente    #C99A3E   (ámbar tostado)
error_comunicacion   #6B7280   (gris neutro — señala "problema técnico", no "veredicto")
```

**Regla de diseño no negociable:** los colores de estado fiscal nunca deben coincidir ni aproximarse a los colores de marca. Si el acento de marca fuera verde, un botón de acción normal se confundiría visualmente con "factura aceptada" — un error real de comunicación visual en un sistema donde el estado de la factura es la información más importante de cada pantalla.

### 2.4 Accesibilidad

Todas las combinaciones texto/fondo deben cumplir WCAG 2.1 AA (mínimo 4.5:1 para texto normal, 3:1 para texto grande). El estado nunca se comunica solo por color — cada badge de estado lleva ícono + texto, no solo un punto de color, para usuarios con daltonismo.

---

## 3. Tipografía

| Rol | Tipografía | Uso |
|---|---|---|
| **Display** | Bricolage Grotesque | Títulos, encabezados. Tiene carácter y calidez sin recurrir a la serif de alto contraste ya sobreusada. |
| **Cuerpo/UI** | Karla | Párrafos, labels, botones. Humanista, terminaciones suaves — legible y amigable en formularios densos. |
| **Numérico** | IBM Plex Mono (cifras tabulares) | Montos, consecutivos, claves numéricas. Imprescindible para que los montos se alineen verticalmente por dígito en las tablas — una fuente proporcional no lo logra. |

Máximo 3 pesos por tipografía. Escala tipográfica con relación matemática (1.25x), base 16px.

---

## 4. Elemento de firma — el "sello cálido"

Badge de estado (ACEPTADO / RECHAZADO / ENVIADO / PENDIENTE) con silueta de sello circular de borde perforado — evocando un timbre o sello postal — pero con esquinas suaves y color de estado en vez de tinta roja de trámite oficial.

Aparece consistentemente en: listado de facturas, detalle de factura, notificaciones de cambio de estado. Es el único elemento "decorativo" deliberado del sistema — el resto de la interfaz se mantiene sobrio (ver sección 6, restricción).

---

## 5. Concepto de layout

```
┌─────────────┬──────────────────────────────────────────────┐
│             │  [Empresa ▾]                    [👤 Perfil ▾] │
│  FRACTALL   ├──────────────────────────────────────────────┤
│             │                                                │
│  Facturas   │   Facturas                      [+ Nueva]     │
│  Clientes   │   ┌──────────────────────────────────────┐    │
│  Productos  │   │ N°     Cliente        Total   Estado │    │
│  Empresa    │   │ 0012   Soda El Fogón  ₡45,000 (✓ acep)│    │
│             │   │ 0011   J. Pérez       ₡12,500 (⏳ env)│    │
│             │   └──────────────────────────────────────┘    │
│             │                        [‹ Anterior] [Siguiente ›]│
└─────────────┴──────────────────────────────────────────────┘
```

- Sidebar fijo con navegación principal (Facturas, Clientes, Productos, Empresa).
- Topbar con selector de tenant (cambio de empresa en caliente) y menú de perfil.
- Tarjetas con borde de 1px en `arena`, sin sombras ni gradientes — profundidad funcional (modales sobre contenido, dropdowns sobre UI), no depth skeumórfico.
- Montos alineados a la derecha, tipografía mono con cifras tabulares.

### 5.1 Responsive — mobile

Punto de quiebre `md` (768px, Tailwind por defecto) — coincide con `ANCHO_PUNTO_QUIEBRE_MOVIL` de fractall-flet, la misma app portada a Flet.

- Padding lateral máximo en pantallas angostas: token `lateral` (1.2rem) — `theme.spacing.lateral` en `tailwind.config.ts`, clase `px-lateral`. En `md:` en adelante se puede volver a un padding más generoso (`md:px-6`, `md:px-8` según el contexto).
- Sidebar fijo (desktop) se reemplaza por drawer (`Sheet`) abierto desde un botón hamburguesa en el topbar por debajo de `md`; el selector de empresa activa vive al pie del sidebar/drawer, no en el topbar.
- Listados con tabla (`TablaConPaginacion`): la tabla solo se muestra desde `md`; por debajo se reemplaza por una lista de tarjetas (una por fila), con los mismos datos priorizados por relevancia — igual criterio que las vistas de listado de fractall-flet, que son 100% tarjetas.

---

## 6. Restricción — dónde se gasta la calidez y dónde no

La calidez del sistema vive en la **personalidad** (Bricolage Grotesque para títulos, el sello como elemento de firma, copy en tono cercano en pantallas de bienvenida/confirmación) — no en decoración aplicada indiscriminadamente. El resto de la interfaz (tablas, formularios, flujos de captura) se mantiene sobrio y funcional: un sistema donde alguien declara impuestos no se beneficia de calidez aplicada a cada rincón, solo en los puntos de contacto correctos.

Principio de ejecución: simplicidad por reducción — cada elemento debe justificar su existencia; jerarquía por tipografía/color/espaciado, no por elevación; sin `glassmorphism`, sin sombras decorativas.

---

## 7. Voz y tono del copy

- Nombrar acciones por lo que la persona controla, nunca por cómo está construido el sistema (ej. "Reenviar factura", no "Reintentar transmisión del comprobante").
- Voz activa: un botón dice exactamente lo que ocurre al usarlo — "Guardar cambios", no "Enviar". La acción mantiene el mismo nombre en todo el flujo: si el botón dice "Reenviar", el toast de confirmación dice "Reenviada", no "Procesado".
- Errores: explican qué pasó y cómo corregirlo, en voz del sistema, nunca en primera persona ni con disculpas ("El CABYS ingresado no es válido — verifique el código e intente de nuevo", no "Lo sentimos, algo salió mal").
- Estados vacíos como invitación a actuar: "Aún no tiene productos registrados — Agregar el primero", no "No hay datos".

---

## 8. Pendiente de decidir

- [ ] Validar el par tipográfico (Bricolage Grotesque + Karla) renderizado en contexto real antes de fijarlo — legibilidad en formularios densos con datos fiscales (números largos, códigos CABYS de 13 dígitos) puede exigir ajuste de tracking/tamaño.
- [ ] Confirmar si el "sello cálido" funciona visualmente a tamaño pequeño (badge inline en una fila de tabla) o si necesita una versión simplificada para ese contexto específico.
