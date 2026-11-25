## Qué cambia

## Comprobaciones
- [ ] `npm run security:check` pasa (audit + lint + tests)
- [ ] Probado en el navegador (modo móvil) o en un Android real
- [ ] Ningún dato nuevo sale del móvil (si sale, actualizar `legal/` y Data Safety)
- [ ] Si cambian textos legales: `npm run legal:sync`, `npm run docs:build` y subir `LEGAL_VERSION`
- [ ] Sin claves, `.env` ni `.jks` en el diff
