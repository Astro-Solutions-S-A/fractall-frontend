---
titulo: "FRACTALL — Electronic Invoicing Platform"
descripcion_corta: "Multi-tenant SaaS electronic invoicing platform for Costa Rica compliant with Hacienda v4.4, built for freelancers and small businesses."
---

## Description

**FRACTALL** is a multi-tenant SaaS electronic invoicing platform built for Costa Rica's tax compliance framework (**Ministerio de Hacienda v4.4**). It is designed for freelancers and small businesses that need to issue electronic tax documents without dealing with intimidating, bureaucratic interfaces.

Through the web application, businesses manage the full invoicing lifecycle:

- Guided wizard to issue **Electronic Invoices**, **Electronic Receipts (Tiquete)**, **Credit Notes**, and **Debit Notes**.
- Management of **customers** (including tax exemptions) and **products/services** with live **CABYS** catalog search.
- Company tax setup: `.p12` cryptographic certificate upload, Hacienda OAuth credentials, sequential numbering configuration, and sandbox/production environment management.
- Real-time document lifecycle tracking (`GENERATED → SIGNED → SENT → ACCEPTED / REJECTED / ERROR`), **PDF/XML** downloads, and safe resend workflows when external communication fails.
- Multi-company switching and **MFA (TOTP)** authentication.

## Challenge

Electronic invoicing in Costa Rica carries strict regulatory, security, and reliability requirements:

- **Hacienda v4.4 compliance:** digitally signed XML generation (XAdES), strictly sequential numbering without gaps or duplicates, mandatory CABYS codes, and document-specific validation rules.
- **Sensitive credential protection:** safeguarding each company's `.p12` signing certificate, PIN, and Hacienda credentials without exposing secrets in plaintext or to the browser.
- **Strict multi-tenant isolation:** ensuring no user or query can ever leak tax records across companies.
- **External API resilience:** handling Ministry of Finance latency or downtime without losing documents or causing duplicate submissions, while keeping the UI calm and approachable for non-technical users.

## Solution

We engineered a modular architecture focused on security, visual clarity, and operational resilience:

- **Next.js App Router BFF (React + TypeScript):** the browser never talks directly to the internal backend or touches raw tokens; sessions stay in `httpOnly` cookies while Route Handlers and Server Actions mediate all API calls.
- **Custom accessible design system:** a warm, approachable visual language (tabular numerals for amounts, WCAG AA contrast) anchored by a distinctive *tax status seal* whose colors remain strictly separated from brand accents so invoice status is always unmistakable.
- **Resilient backend (Java 21 + Spring Boot + PostgreSQL):** fail-closed multi-tenant isolation, transactional sequential numbering, secret encryption via **HashiCorp Vault (Transit)**, document storage on **OCI Object Storage**, and lease-protected polling and resend workflows.
- **Hardened deployment:** Dockerized services running on ARM64 cloud infrastructure behind Cloudflare Tunnel, keeping the database and backend off the public internet.

## Result

- Live production platform at **[fractall.app](https://fractall.app)** supporting Electronic Invoices, Electronic Receipts, Credit Notes, and Debit Notes under **Hacienda v4.4**.
- End-to-end onboarding, MFA authentication, CABYS and tax-exemption catalogs, signing, submission, PDF/XML delivery, and automated/manual error recovery.
- Solid architectural foundation supporting upcoming product milestones, including tax/cash-flow reporting, receivables tracking, and a companion native POS client.
