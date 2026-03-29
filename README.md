# Hokm — Persian Card Game

A real-time multiplayer implementation of Hokm (Court Piece / حکم) for 4 players.

- 4 human players, 2 teams (seats 1 & 3 vs seats 2 & 4)
- App deals cards, enforces rules, tracks score — players just click to play
- First team to 7 points wins

---

## Free Deployment (Vercel + Pusher + Upstash)

All three services have free tiers that are more than enough for casual play.

### Step 1 — Pusher (real-time events)

1. Go to [pusher.com](https://pusher.com) and create a free account
2. Click **Create app**
3. Give it a name (e.g. `hokm`), pick the cluster closest to you (e.g. `us2`, `eu`, `ap2`)
4. Open the app and go to **App Keys** — you'll need these four values:
   - `app_id`
   - `key`
   - `secret`
   - `cluster`

### Step 2 — Upstash Redis (game state storage)

1. Go to [upstash.com](https://upstash.com) and create a free account
2. Click **Create Database**
3. Choose **Redis**, give it a name, pick a region close to you
4. Open the database and scroll to **REST API** — you'll need:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

### Step 3 — Deploy to Vercel

1. Push this repo to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   # Create a new repo on github.com, then:
   git remote add origin https://github.com/YOUR_USERNAME/hokm-game.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) and sign in with GitHub

3. Click **Add New → Project** and import your `hokm-game` repo

4. Before deploying, open **Environment Variables** and add all of these:

   | Name | Value |
   |------|-------|
   | `PUSHER_APP_ID` | your Pusher app_id |
   | `PUSHER_KEY` | your Pusher key |
   | `PUSHER_SECRET` | your Pusher secret |
   | `PUSHER_CLUSTER` | e.g. `us2` |
   | `NEXT_PUBLIC_PUSHER_KEY` | same as `PUSHER_KEY` |
   | `NEXT_PUBLIC_PUSHER_CLUSTER` | same as `PUSHER_CLUSTER` |
   | `UPSTASH_REDIS_REST_URL` | your Upstash REST URL |
   | `UPSTASH_REDIS_REST_TOKEN` | your Upstash REST token |
   | `SESSION_SECRET` | any long random string |
   | `NEXT_PUBLIC_APP_URL` | your Vercel URL, e.g. `https://hokm-game.vercel.app` |

5. Click **Deploy** — Vercel builds and hosts it automatically

6. Share your Vercel URL with friends and play!

> **Note:** Once deployed, update `NEXT_PUBLIC_APP_URL` in Vercel to your actual deployment URL if it differs from what you set.

---

## Run Locally (no accounts needed)

The app falls back to in-memory storage and polling when credentials are absent, so you can test with 4 browser tabs on your machine without setting anything up.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, create a game, and share the room link with the other tabs.

---

## How to Play

1. One player creates a game and shares the link
2. Three others open the link and enter their name to join
3. Game starts automatically when all 4 players are in
4. The **Hakem** (marked with an **H** badge) sees their 5 cards first and picks the trump suit
5. Everyone receives their full 13-card hand
6. Hakem leads the first trick — click a card to play it
7. You must follow suit if you can; otherwise play anything
8. Highest trump wins the trick; if no trump was played, highest card of the led suit wins
9. Trick winner leads the next trick

### Scoring

| Result | Points |
|--------|--------|
| Win the round (opponent took at least 1 trick) | **1 pt** |
| **Kot** — your team took all 7 tricks, opponents got none | **2 pts** |
| **Hakem Koti** — Hakem's *opponents* swept all 7 tricks | **3 pts** |

First team to **7 points** wins the game.

If Hakem's team wins the round, Hakem keeps their role next round.
If Hakem's team loses, the Hakem role rotates to the next player.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 14](https://nextjs.org) — App Router, TypeScript |
| Real-time | [Pusher Channels](https://pusher.com) — WebSocket events |
| Storage | [Upstash Redis](https://upstash.com) — serverless KV store |
| Styling | [Tailwind CSS](https://tailwindcss.com) |
| Hosting | [Vercel](https://vercel.com) |
