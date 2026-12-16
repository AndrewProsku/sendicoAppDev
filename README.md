# Sendico
Use Node 24 LTS, npm ci --legacy-peer-deps and npm start.
Copy .env.example to .env on a fresh checkout.
Set EXPO_PUBLIC_API_URL to https://your-backend.example/api (direct backend, no redirect).
Set EXPO_PUBLIC_SENDICO_SECURE_KEY to the current disposable development key.
Expo embeds public variables in the bundle. Never use a server secret.
Reload the app after changing the key. No key rotation is configured.
Only GET /api/banners?banners_location=main uses the backend.
EXPO_PUBLIC_SITE_URL resolves image paths and website links.
Run node --test api.test.mjs for offline tests.