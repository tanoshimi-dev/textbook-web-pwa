# PWA Notification Backend

Backend server for handling push notifications in PWA application.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Generate VAPID keys:

```bash
node generate-vapid-keys.js
```

3. Copy the generated keys to `.env` file

4. Start the server:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

## API Endpoints

- `POST /api/subscribe` - Subscribe to notifications
- `POST /api/unsubscribe` - Unsubscribe from notifications
- `POST /api/notify` - Send notification to all subscribers
- `GET /api/vapid-public-key` - Get VAPID public key
- `GET /api/health` - Health check

## Example Notification Request

```bash
curl -X POST http://localhost:3001/api/notify \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Hello!",
    "body": "This is a test notification",
    "icon": "/icon-192x192.png",
    "url": "/"
  }'
```
