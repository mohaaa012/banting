# L — TRANSFERENCIAS INTERNACIONALES

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

## v1 local-first
Si ningún dato personal sale del dispositivo, **no hay transferencia internacional** de la que el desarrollador sea responsable. Dos matices importantes:

1. **Copia de seguridad de Android (Google).** Puede replicar datos de la app a servidores de Google, posiblemente fuera del EEE. Aquí el responsable del backup es el proveedor del SO y el propio usuario que lo activa, no BANTING; aun así, **informar al usuario** en la política de privacidad y valorar excluir los datos del backup.
2. **Recursos remotos (fuentes, CDN).** Una llamada a un servidor fuera del EEE transmite la IP del usuario → posible transferencia. **Servir recursos en local** lo evita.

## Si se añade nube/telemetría
- Identificar el país del proveedor.
- Base de transferencia: decisión de adecuación (p. ej., EE. UU. bajo el EU-US Data Privacy Framework si el proveedor está certificado) o **Cláusulas Contractuales Tipo (SCC)** + evaluación de impacto de la transferencia (TIA).
- Para datos de salud, extremar garantías.

**Estado v1:** sin transferencias atribuibles al responsable, salvo las advertencias 1 y 2.
