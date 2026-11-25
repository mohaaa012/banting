# D — EVALUACIÓN DE CATEGORÍAS ESPECIALES (ART. 9 RGPD)

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

> Pregunta central del encargo: ¿los datos de BANTING son "datos relativos a la salud" del art. 9 RGPD? La respuesta determina casi todo lo demás.

## 1. Marco
El art. 9.1 RGPD prohíbe, por defecto, tratar "datos relativos a la salud", salvo que concurra una excepción del art. 9.2 (consentimiento explícito, etc.). "Datos de salud" (art. 4.15) = datos relativos al estado físico o mental, **incluida la prestación de servicios que revelen información sobre ese estado**.

## 2. Análisis dato por dato
| Dato | ¿Salud (art. 9)? | Razonamiento |
|---|---|---|
| **Alergias e intolerancias** | **Sí** | Revelan directamente una condición física. Es el caso más claro. |
| Registro de alimentos aislado | Normalmente **no** | Comer un alimento no revela, por sí solo, un estado de salud. |
| Registro + objetivo médico (p. ej., control de diabetes, peso clínico) | **Sí** | El contexto convierte el dato en revelador de salud. |
| Historial nutricional agregado | **Puede serlo** | Si permite inferir un trastorno, enfermedad o estado. |
| Hidratación, listas de compra, preferencias | No | No revelan estado de salud por sí mismos. |

**Conclusión:** BANTING trata, al menos, **una categoría especial inequívoca (alergias/intolerancias)** y potencialmente otras por contexto. No se puede negar la presencia de datos de salud.

## 3. El matiz "local-first" (clave y a validar con abogado)
Cuando los datos de salud se almacenan **exclusivamente en el dispositivo del propio usuario**, bajo su control, y el desarrollador **no tiene acceso ni los recibe**, es defendible que el desarrollador **no realiza un "tratamiento" de esos datos como responsable** en el sentido del RGPD (de forma análoga al software que funciona íntegramente en local). En ese escenario:
- No se necesita una excepción del art. 9.2 para un tratamiento que el desarrollador no realiza.
- Subsisten, no obstante: deberes de transparencia e información, privacidad desde el diseño/por defecto (art. 25), y responsabilidad por cualquier flujo de datos que el binario sí provoque.

**Advertencias importantes:**
1. Esta postura **no está confirmada** por una resolución expresa de la AEPD/CEPD para apps puramente locales; trátese como criterio razonado, no como certeza.
2. En cuanto **cualquier** dato de salud salga del dispositivo (telemetría, crash logs con contenido, copia del SO que incluya datos de la app, función futura de sincronización), **se activa el art. 9** y se necesita base del art. 6 **y** excepción del art. 9.2 (previsiblemente **consentimiento explícito**, art. 9.2.a).

## 4. Recomendación
- Diseñar para que **ningún dato de salud salga del dispositivo** en v1 (refuerza la postura anterior).
- Si se añade sincronización/nube o telemetría: implementar **consentimiento explícito, granular y revocable** específico para datos de salud, con base art. 6(1)(a)+9(2)(a), y revisar la DPIA (Doc. H).
- Documentar expresamente en la política de privacidad que la app trata datos sensibles en local y que el titular no accede a ellos.
