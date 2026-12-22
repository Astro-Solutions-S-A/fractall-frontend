---
publicar: true
titulo: "FRACTALL — Plataforma de Facturación Electrónica"
descripcion_corta: "Plataforma SaaS multi-tenant de facturación electrónica para Costa Rica compatible con Hacienda v4.4, diseñada para personas independientes y pequeñas empresas."
categoria: "FullStack"
estado: "En desarrollo"
tecnologias:
  - "Next.js"
  - "React"
  - "TypeScript"
  - "Tailwind CSS"
  - "Java"
  - "Spring Boot"
  - "PostgreSQL"
  - "HashiCorp Vault"
  - "Docker"
cliente: "Astro Solutions (Producto propio)"
fecha_inicio: "2026-07-05"
url_demo: "https://fractall.app"
# url_repositorio omitido deliberadamente (repositorio privado)
# equipo:
#   - miembro: "tu-email@astro-solutions.net"
#     rol: "Full Stack Developer"
imagenes:
  - src: "docs/images/empresa-datos-fiscales.png"
    alt: "FRACTALL — Configuración de datos fiscales de la empresa y consulta automática en Hacienda"
  - src: "docs/images/configuracion-hacienda.png"
    alt: "FRACTALL — Configuración de ambiente Sandbox/Producción, certificado .p12, credenciales ATV y consecutivos"
  - src: "docs/images/facturas-listado.png"
    alt: "FRACTALL — Panel de comprobantes electrónicos con filtros por estado, tipo de documento y fechas"
  - src: "docs/images/nuevo-cliente.png"
    alt: "FRACTALL — Alta de cliente con búsqueda en Hacienda y ubicación territorial de Costa Rica"
  - src: "docs/images/nuevo-producto.png"
    alt: "FRACTALL — Registro de producto con buscador de código CABYS y unidad de medida FE"
---

## Descripción

**FRACTALL** es una plataforma SaaS multi-tenant de facturación electrónica diseñada para el régimen tributario de Costa Rica (**Ministerio de Hacienda v4.4**). Está orientada a profesionales independientes y pequeñas empresas que necesitan emitir comprobantes electrónicos sin enfrentarse a interfaces burocráticas complejas.

Desde la aplicación web se gestiona el ciclo completo de facturación:

- Emisión de **Factura Electrónica**, **Tiquete Electrónico**, **Nota de Crédito** y **Nota de Débito** mediante un asistente guiado paso a paso.
- Administración de catálogos de **clientes** (con exoneraciones fiscales), **productos y servicios** con buscador **CABYS** en vivo.
- Configuración fiscal por empresa: certificado criptográfico `.p12`, credenciales OAuth de Hacienda, consecutivos y operación en ambientes de pruebas y producción.
- Seguimiento del ciclo de vida del comprobante (`GENERADO → FIRMADO → ENVIADO → ACEPTADO / RECHAZADO / ERROR`), descarga de entregables **PDF/XML** y reenvío seguro ante fallos de comunicación.
- Soporte multi-empresa con cambio rápido de organización y autenticación reforzada con **MFA (TOTP)**.

## Desafío

La facturación electrónica en Costa Rica impone requisitos estrictos de cumplimiento, seguridad e integridad:

- **Cumplimiento normativo v4.4:** generación de XML firmado digitalmente (XAdES), consecutivos estrictamente secuenciales sin saltos ni duplicados, códigos CABYS obligatorios y reglas diferenciadas por tipo de comprobante.
- **Seguridad de credenciales sensibles:** custodia del certificado `.p12`, su PIN y las credenciales de Hacienda de cada empresa sin exponer secretos en texto plano ni en el navegador.
- **Aislamiento multi-tenant:** garantizar que ningún usuario o consulta pueda acceder a datos fiscales de otra empresa.
- **Resiliencia ante Hacienda:** manejar caídas o latencias del API externo sin perder comprobantes ni generar envíos duplicados, manteniendo una experiencia clara y poco intimidante para usuarios no técnicos.

## Solución

Se construyó una arquitectura modular centrada en la seguridad, la claridad visual y la confiabilidad operativa:

- **Frontend web como BFF (Next.js App Router + React + TypeScript):** el navegador nunca se comunica directamente con el API interno ni manipula tokens; la sesión viaja exclusivamente en cookies `httpOnly` y los *Route Handlers* / *Server Actions* actúan como capa intermedia segura.
- **Sistema de diseño propio y accesible:** identidad cálida (paleta papel/tinta/cosecha, tipografía tabular para montos y contraste WCAG AA) cuyo elemento distintivo es un *sello de estado fiscal* con colores independientes de los acentos de marca para comunicar de un vistazo el resultado de cada comprobante.
- **Backend robusto (Java 21 + Spring Boot + PostgreSQL):** aislamiento multi-tenant fail-closed, generación de consecutivos bajo bloqueo transaccional, cifrado de secretos mediante **HashiCorp Vault (Transit)**, almacenamiento de comprobantes en **OCI Object Storage** y mecanismo de consulta/reenvío controlado por arrendamiento.
- **Despliegue endurecido:** contenedores Docker desplegados en infraestructura cloud ARM64 detrás de Cloudflare Tunnel, sin exponer bases de datos ni el backend directamente a Internet.

## Resultado

- Plataforma desplegada en producción en **[fractall.app](https://fractall.app)** con soporte operativo para Factura Electrónica, Tiquete, Nota de Crédito y Nota de Débito bajo **Hacienda v4.4**.
- Flujo completo de registro, autenticación con MFA, gestión de catálogos CABYS/exoneraciones, emisión, firma, envío, descarga de PDF/XML y recuperación ante errores de transmisión.
- Base técnica preparada para las siguientes etapas del producto, incluyendo reportes fiscales, gestión de cobros y un cliente móvil/POS nativo complementario.
