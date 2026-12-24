# Twogether App

Twogether is a React Native prototype for shared couple activities, drawing and charades prompts, audio duets, rewards, and a relationship journey.

## Local setup

1. Install the root dependencies with `npm install`.
2. Create `backend/.env` with `JWT_SECRET` set to a random value. Generate one with `openssl rand -hex 32`.
3. Start the API from `backend` with `npm install && npm run dev`.
4. In another terminal, start Expo with an address reachable from the phone or simulator:

   ```sh
   EXPO_PUBLIC_API_URL=http://YOUR_DEVELOPMENT_HOST:4000 npm start
   ```

Use the computer's LAN address for a physical phone; `localhost` points back to the phone.

## Checks

```sh
npm run lint
npm test
```

Detox also needs a configured iOS simulator or Android emulator.

## Deployment boundary

Set `JWT_SECRET` in backend/Vercel environment settings and `EXPO_PUBLIC_API_URL` in the Expo build environment. The current API keeps accounts and sessions in process memory and media files in temporary local storage. It is a development prototype; server restarts can lose data. Add a persistent database and object storage before using real couple or media data.
