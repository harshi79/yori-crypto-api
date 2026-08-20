# Crypto Price API – Real-time USDT & TON Prices

Beautiful dark purple UI + Free API for **USDT-INR** and **TON-INR/USD** prices.

Perfect for hosting on **Vercel**.

## Features

- Real-time prices from CoinGecko
- USDT price in ₹ (INR)
- Toncoin price in $ and ₹
- 24h change %
- Sparkline charts (last 7 days)
- Clean JSON API endpoints
- Same design style as popular crypto cards

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy on Vercel (Free)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import the repo
4. Deploy (zero config needed)

Your live URL will be: `https://your-project.vercel.app`

## API Endpoints

### Get all prices
```
GET /api/prices
```

### Get single coin
```
GET /api/prices?coin=usdt
GET /api/prices?coin=ton
```

### Chart data
```
GET /api/chart?coin=ton&days=7&currency=inr
GET /api/chart?coin=usdt&days=7&currency=inr
```

## Customize

- Change `"yourname"` in `app/page.tsx` to your brand name
- Colors are in Tailwind config + page styles

## Tech Stack

- Next.js 15 (App Router)
- Tailwind CSS
- TypeScript
- CoinGecko Free API

---

Made for easy Vercel hosting 🚀
