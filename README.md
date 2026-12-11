# RunnerMKT Seller app

Where sellers apply, confirm their email, complete their business and payout details, and (in later parts) manage products, stock and orders.
Deploy it on its own address (for example `sell.runnermkt.com`).

## Run it (PowerShell)

```powershell
pnpm install
Copy-Item .env.example .env.local
pnpm dev        # http://localhost:3101
```

- `NEXT_PUBLIC_API_URL` = the RunnerMKT API (default `http://localhost:4100`).
- On the API: add this app's address to `CORS_ORIGIN` (comma-separated with the other apps) and set `VENDOR_URL` (used in the links in emails).
- New sellers start as **pending**. An admin approves them in the admin console under **Sellers**; they get an email either way.
- Sessions last 7 days but are kept in the browser tab only, so closing the tab signs out.
