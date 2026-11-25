<div align="center">

<img src="public/favicon.svg" width="72" alt="BANTING" />

# BANTING

**Come mejor, sin complicarte.**
App Android gratuita de seguimiento nutricional: diario, recetas, plan semanal y lista de la compra.
Tus datos se quedan en tu móvil.

![Android](https://img.shields.io/badge/Android-Capacitor%208-0f8a5b?logo=android&logoColor=white)
![React](https://img.shields.io/badge/React-19-0f8a5b?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-0f8a5b?logo=typescript&logoColor=white)
![Privacidad](https://img.shields.io/badge/servidores-0-0f8a5b)
![Precio](https://img.shields.io/badge/precio-gratis-0f8a5b)

<img src=".github/assets/login.jpg" width="200" alt="Inicio de sesión" />
<img src=".github/assets/hoy.jpg" width="200" alt="Pantalla Hoy" />
<img src=".github/assets/recetas.jpg" width="200" alt="Recetas" />
<img src=".github/assets/progreso.jpg" width="200" alt="Progreso" />

</div>

---

## Índice
- [Qué hace](#qué-hace)
- [Privacidad y seguridad](#privacidad-y-seguridad)
- [Empezar](#empezar)
- [Instalarla en tu móvil](#instalarla-en-tu-móvil)
- [Scripts](#scripts)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Antes de publicar](#antes-de-publicar)

## Qué hace

| Pantalla | Funciones |
|---|---|
| **Inicio de sesión** | Solo con Google · una casilla (sin premarcar) para confirmar 16+ y aceptar Términos, Aviso nutricional y Privacidad · datos separados por cuenta |
| **Hoy** | Diario por comidas · anillo de calorías · macros · agua con vasos de 250 ml · selector de semana · confeti al cumplir objetivos |
| **Añadir** | 150+ alimentos con los 14 alérgenos UE · búsqueda sin acentos · recientes · porciones · alimentos propios desde la etiqueta |
| **Recetas** | 14 recetas originales · nutrientes por ración · raciones ajustables · favoritas · filtros por comida, dieta y alérgenos |
| **Mi semana** | Planificador semanal · registrar lo planificado con un toque · generar la lista de la compra |
| **Compra** | Agrupada por secciones · suma cantidades repetidas · convierte cocinado → crudo |
| **Progreso** | 7 / 30 días · calorías frente al objetivo · reparto real de macros · fibra · agua |
| **Perfil** | Objetivos · alergias · dieta · exportar JSON/CSV · importar · documentos legales · cerrar sesión · eliminar cuenta |

## Privacidad y seguridad

- **Local-first:** sin servidores, sin analítica, sin anuncios. Diario, alergias y ajustes viven en IndexedDB/LocalStorage del móvil, una base por cuenta.
- **Fuera de la nube de Google:** `allowBackup="false"` y `data_extraction_rules.xml`.
- **Solo HTTPS**, CSP que bloquea cualquier envío a otros dominios, y validación estricta de todo lo que entra (copias importadas, formularios, almacenamiento).
- **En cada push**, CI ejecuta gitleaks sobre todo el historial, `npm audit`, lint y 37 tests (incluidos tests de ataque).

Detalles y procedimiento ante una clave filtrada: [`SECURITY.md`](SECURITY.md).

## Empezar

Requisitos: [Node.js 22+](https://nodejs.org) (ver `.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:5173 — usa el modo móvil del navegador (F12)
```

Sin `GOOGLE_WEB_CLIENT_ID` configurado, la pantalla de inicio ofrece **"Probar la demo sin cuenta"**. Con el ID configurado, ese botón desaparece y solo queda Google.

## Instalarla en tu móvil

**Sin instalar nada:** cada push a `main` compila la app en GitHub Actions.
1. Pestaña **Actions** → ejecución "Android" → **Artifacts** → `banting-debug-apk`.
2. Descomprime, pasa `app-debug.apk` al móvil y ábrelo (permite "instalar apps de origen desconocido").

El APK *debug* sirve para probar en modo demo. Para probar el inicio de sesión con Google necesitas el APK firmado (`banting-release-apk`): ver [GUIA_PUBLICACION.md](GUIA_PUBLICACION.md).

**Con Android Studio:**
```bash
npm run android:sync   # compila la web y la copia al proyecto Android
npm run android:open   # abre Android Studio → ▶ con el móvil conectado
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | 37 tests: nutrición, compra, fechas, copias, ataques |
| `npm run lint` | oxlint |
| `npm run security:check` | `npm audit` + lint + tests |
| `npm run build` | Build de producción (con CSP) en `dist/` |
| `npm run build:single` | Un único `index.html` autocontenido (demo web) |
| `npm run android:sync` | Build + copia al proyecto Android |
| `npm run legal:sync` | Copia `legal/PUBLIC_LEGAL_DOCUMENTS` a la app |
| `npm run docs:build` | Genera las páginas legales públicas en `docs/` |

## Estructura del proyecto

```
src/
  config.ts       ID de Google, email de contacto, URL de eliminación   ← rellenar
  data/           alimentos (por 100 g), recetas, alérgenos UE, tipos
  lib/            auth (Google) · db (IndexedDB por cuenta) · settings · validate (seguridad)
                  backup (exportar/importar) · nutrition · grocery · motion · tests
  screens/        Login · Today · Recipes (+ Plan) · Grocery · Progress · SettingsScreen · Legal
  components/     ui · AddFoodSheet · CustomFoodForm · RecipeDetail · Confetti
  legal/          documentos legales empaquetados en la app (generado: npm run legal:sync)
android/          proyecto nativo Capacitor (HTTPS-only, sin copia en la nube)
legal/            documentación legal y RGPD completa (fuente única)   ← privada
docs/             páginas públicas: privacidad, términos, eliminar cuenta
scripts/          utilidades de build
.github/          CI (Android + seguridad), Dependabot, plantillas
```

**Añadir alimentos o recetas:** `src/data/foods.ts` (valores por 100 g) o `src/data/recipes.ts`. Los tests comprueban ids únicos, ingredientes existentes y que las calorías cuadran con los macros.

## Antes de publicar

Busca `PENDIENTE` en todo el proyecto. Lo esencial:

- [ ] `appId` definitivo en `capacitor.config.ts` y `android/app/build.gradle` (no se puede cambiar tras publicar)
- [ ] `src/config.ts`: `GOOGLE_WEB_CLIENT_ID`, `CONTACT_EMAIL`, `ACCOUNT_DELETION_URL`
- [ ] Datos del titular en `legal/PUBLIC_LEGAL_DOCUMENTS` y revisión por un abogado
- [ ] Clave de firma en GitHub Secrets
- [ ] Páginas de `docs/` publicadas en una URL pública

Paso a paso: [GUIA_PUBLICACION.md](GUIA_PUBLICACION.md) · Checklist legal: [`legal/IMPLEMENTATION_CHECKLIST`](legal/IMPLEMENTATION_CHECKLIST/CHECKLIST_PRE_LANZAMIENTO.md)

---

<sub>Los valores nutricionales son estimaciones medias. BANTING no sustituye el consejo de un profesional sanitario. © Todos los derechos reservados — ver [LICENSE](LICENSE).</sub>
