# Discord PC by lander — Canal OTA (Sin Reinstalar IPA)

Este repositorio público sirve únicamente los archivos actualizables en caliente (OTA) para **DiscordPC-Lander.ipa v10.38+**:

- `manifest.json` — versión OTA (`otaVersion`), notas (`changelog`) y hashes **SHA-256** verificados por CryptoKit en iOS.
- `lander_hook.js` — motor completo del Lander Audio Hook + UI Stealth.
- `ota_patch.js` — parches JS inyectados en `discord.com` al inicio de la página.
- `ota_patch.css` — parches CSS inyectados en `discord.com`.

Para publicar una actualización en caliente:
1. Edita `lander_hook.js`, `ota_patch.js` o `ota_patch.css`.
2. Sube `otaVersion` (ej. `"10.38.1"`) y actualiza los `sha256` en `manifest.json`.
3. Haz push a `main` — en 2 segundos la app en tu iPhone descarga, verifica SHA-256 y aplica el cambio sin reinstalar ninguna IPA.
