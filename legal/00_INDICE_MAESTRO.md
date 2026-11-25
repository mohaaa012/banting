# BANTING — ÍNDICE MAESTRO DE CUMPLIMIENTO LEGAL

**Versión del paquete:** 1.2 (gratuita, solo Android, inicio de sesión con Google)
**Fecha de emisión:** 2026-11-23
**Jurisdicción objetivo:** España / Unión Europea
**Estado:** BORRADOR para revisión por abogado colegiado de derecho digital y protección de datos.

---

## AVISO IMPORTANTE

Este paquete **no constituye asesoramiento jurídico** ni sustituye la revisión por un abogado colegiado en España. Ha sido redactado como un conjunto de borradores técnicos adaptados a la arquitectura declarada de BANTING. No garantiza inmunidad frente a reclamaciones, inspecciones o sanciones. Todos los datos de identificación de la empresa/titular aparecen como marcadores `[PENDIENTE: ...]` y deben completarse y verificarse antes de cualquier publicación.

No declares que BANTING cumple íntegramente la normativa hasta que la implementación real (SDKs, integraciones del sistema operativo, copias de seguridad, telemetría) haya sido auditada.

---

## ARQUITECTURA ASUMIDA (v1)

Los documentos se han redactado sobre estas premisas declaradas. **Si alguna cambia, hay que revisar los documentos afectados** (se indica cuáles):

| Premisa v1 | Afecta a |
|---|---|
| Local-first (React, TypeScript, Tailwind, IndexedDB, LocalStorage) | 03, 04, A, C, D, H |
| Sin backend propio ni base de datos externa | 03, B, K, L |
| Sin APIs de IA externas | 08 |
| **Inicio de sesión obligatorio con Google**; la cuenta (ID, nombre, email) se guarda solo en el dispositivo | 02, 03, 04, 07, 09, Google Play, R-11, R-12 |
| Sin transmisión innecesaria de datos personales | 03, 04, G, L |
| Distribución **solo en Google Play (Android)** — confirmado | Google Play, 06, 09 |
| Sin publicidad (asumido; no declarado) | 04, 09, Google |
| **Gratuita, sin compras ni suscripciones — confirmado** | 06, EAA |

---

## CONTENIDO DE LA CARPETA

### /PUBLIC_LEGAL_DOCUMENTS/ — Documentos publicables
- `01_AVISO_LEGAL.md`
- `02_TERMINOS_Y_CONDICIONES.md`
- `03_POLITICA_DE_PRIVACIDAD.md`
- `04_POLITICA_COOKIES_Y_ALMACENAMIENTO_LOCAL.md`
- `05_DISCLAIMER_NUTRICIONAL.md`
- `06_REEMBOLSOS_Y_CANCELACIONES.md`
- `07_POLITICA_BORRADO_DATOS_Y_CUENTA.md`
- `08_POLITICA_CONTENIDO_IA.md`
- `09_POLITICA_PROTECCION_MENORES.md`
- `10_RECLAMACIONES_Y_RESOLUCION_DISPUTAS.md`
- `11_POLITICA_PROPIEDAD_INTELECTUAL.md`

### /INTERNAL_GDPR_DOCUMENTATION/ — Documentación interna (no publicar)
- `A_INVENTARIO_DE_DATOS.md`
- `B_REGISTRO_ACTIVIDADES_TRATAMIENTO.md`
- `C_EVALUACION_BASES_JURIDICAS.md`
- `D_EVALUACION_CATEGORIAS_ESPECIALES.md`
- `E_CALENDARIO_RETENCION.md`
- `F_CHECKLIST_MEDIDAS_SEGURIDAD.md`
- `G_EVALUACION_RIESGOS_PRIVACIDAD.md`
- `H_CRIBADO_DPIA.md`
- `I_PROCEDIMIENTO_BRECHAS.md`
- `J_PROCEDIMIENTO_DERECHOS.md`
- `K_EVALUACION_ENCARGADOS.md`
- `L_TRANSFERENCIAS_INTERNACIONALES.md`

### /APP_STORE_COMPLIANCE/
- `GOOGLE_PLAY_CHECKLIST.md`

### /RISK_ASSESSMENT/
- `REGISTRO_DE_RIESGOS.md`

### /IMPLEMENTATION_CHECKLIST/
- `CHECKLIST_PRE_LANZAMIENTO.md`
- `PREGUNTAS_LEGALES_SIN_RESOLVER.md`
- `CAMBIOS_TECNICOS_NECESARIOS.md`
- `INFO_A_PUBLICAR_EN_LA_APP.md`

---

## ORDEN DE LECTURA RECOMENDADO
1. `PREGUNTAS_LEGALES_SIN_RESOLVER.md` (decisiones de negocio que bloquean el resto).
2. `A_INVENTARIO_DE_DATOS.md` + `D_EVALUACION_CATEGORIAS_ESPECIALES.md` (el núcleo del análisis).
3. `REGISTRO_DE_RIESGOS.md`.
4. Documentos públicos 01–11.
5. Checklists de tiendas e implementación técnica.

---

## FUENTES LEGALES PRINCIPALES CONSULTADAS
- RGPD — Reglamento (UE) 2016/679.
- LOPDGDD — Ley Orgánica 3/2018.
- LSSI-CE — Ley 34/2002 (art. 22.2 sobre almacenamiento en terminal).
- TRLGDCU — RDL 1/2007 (consumidores y usuarios).
- DSA — Reglamento (UE) 2022/2065.
- AI Act — Reglamento (UE) 2024/1689 (modificado por Reg. (UE) 2026/1744 "Digital Omnibus").
- EAA — Directiva (UE) 2019/882 (aplicable desde 28/06/2025).
- Reglamento (UE) 2024/3228 (cierre de la plataforma ODR, efectivo 20/07/2025).
- Guía de cookies de la AEPD y directrices del CEPD/EDPB.
- Políticas de Google Play (Data Safety / User Data / Health apps).
