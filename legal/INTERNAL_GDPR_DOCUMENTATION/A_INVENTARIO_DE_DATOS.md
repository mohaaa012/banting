# A — INVENTARIO DE DATOS

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

> Objetivo: identificar qué datos recoge, genera, almacena o transmite BANTING. El inventario NO asume que "almacenamiento local = sin obligaciones RGPD".

## 1. Datos introducidos por el usuario (almacenados localmente)
| Dato | Dónde | ¿Dato personal? | ¿Categoría especial (art. 9)? |
|---|---|---|---|
| Registro de alimentos / comidas | IndexedDB/LocalStorage | Sí, si identifica a una persona | **Potencialmente salud** (ver Doc. D) |
| Calorías / macronutrientes | Local | Sí | Posible salud (revela hábitos/estado) |
| Alergias e intolerancias | Local | Sí | **Sí, dato de salud** (ver Doc. D) |
| Objetivos nutricionales / peso (si se pide) | Local | Sí | Posible salud |
| Hidratación | Local | Sí | Bajo |
| Preferencias de usuario | Local | Sí | No |
| Listas de la compra | Local | Sí | No |
| Estadísticas derivadas | Local (generado) | Sí | Igual que su fuente |

## 1 bis. Datos de la cuenta (inicio de sesión con Google)
| Dato | Dónde | ¿Dato personal? | ¿Categoría especial? |
|---|---|---|---|
| ID de cuenta de Google | LocalStorage (sesión) | Sí | No |
| Nombre | LocalStorage (sesión) | Sí | No |
| Email | LocalStorage (sesión) | Sí | No |
| Versión y fecha de aceptación de las políticas + confirmación 16+ | LocalStorage (ajustes de la cuenta) | Sí | No |

No se guarda foto ni token de acceso. Los datos de cada cuenta se guardan en una base IndexedDB propia (`banting-<hash del ID>`). El proceso de inicio de sesión lo gestiona Google (servicios de Google Play).

## 2. Datos generados automáticamente
| Dato | Origen | ¿Sale del dispositivo? |
|---|---|---|
| Datos de uso/navegación interna | App | **A verificar** — debe ser NO en v1 |
| Logs de error / crash | SO o SDK | **A verificar** — ver Doc. K |
| Copia de seguridad de Android (Google) | Android | **Sí, potencialmente** (ver Doc. L) |

## 3. Permisos del dispositivo
| Permiso | ¿Se solicita? | Justificación |
|---|---|---|
| Ubicación | `[PENDIENTE: confirmar NO]` | No necesaria para v1 |
| Cámara (escaneo de códigos) | `[PENDIENTE]` | Solo si hay escáner de productos |
| Notificaciones | `[PENDIENTE]` | Recordatorios locales |
| Almacenamiento | Interno a la app | Esencial |

## 4. Terceros
| Elemento | ¿Presente en v1? |
|---|---|
| SDK de analítica | Debe ser **NO** |
| SDK de publicidad | Debe ser **NO** |
| SDK de crash reporting | **A verificar** (Firebase Crashlytics, Sentry, etc.) |
| CDN / fuentes externas | **A verificar** (Google Fonts remotas = transferencia de IP) |

## 5. Conclusión preliminar
Si se confirma que **ningún dato personal abandona el dispositivo** y que **no hay SDKs de terceros que recojan datos**, el tratamiento del que BANTING es responsable se reduce drásticamente, pero **no desaparece**: subsisten deberes de transparencia, el diseño del binario, el comportamiento frente a copias del SO y las exigencias de las tiendas. Cualquier "A verificar" que resulte afirmativo activa obligaciones adicionales (bases jurídicas, transferencias, Data Safety / App Privacy).

**Acción requerida:** auditar el binario y la red (p. ej., con un proxy de inspección) antes del lanzamiento para confirmar los "A verificar".
