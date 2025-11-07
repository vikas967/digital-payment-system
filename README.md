# Simple UPI Pay (Demo) — v2 with History

Link = https://digital-payment-system.onrender.com/

**⚠️ Educational demo only — not a real payment gateway. Do NOT use real UPI PINs or handle real money.**

Features:
- User registration & login (JWT)
- Payment to another user by phone number + UPI PIN check (hashed)
- Wallet balance transfers in MongoDB
- Printable payment receipt
- **NEW:** Transaction history page and API

## Quick start
1. Copy `.env.example` to `.env`, set `MONGODB_URI` and `JWT_SECRET`
2. `npm install`
3. `npm start`
4. Open `http://localhost:3000`

## Endpoints
- `POST /api/auth/register` `{ name, phone(10d), password, upiPin(4-6d) }`
- `POST /api/auth/login` `{ phone, password }` → `{ token, user }`
- `GET  /api/me` (auth) → profile incl. balance
- `POST /api/pay` (auth) `{ toPhone, amount, upiPin }` → `{ receipt }`
- `GET  /api/txns/:ref` (auth) → `{ receipt }`
- `GET  /api/txns` (auth) → `{ items: [...] }` latest transactions for logged-in user

Frontend pages:
- `/` login/register
- `/dashboard.html` make payment
- `/history.html` **new** transaction history (click a row to open the printable receipt)
- `/receipt.html` print/save receipt

## Notes
- Passwords & UPI PINs are **hashed** (bcrypt) — never store plaintext.
- This is a **mock** wallet transfer; no real UPI/NPCI integration.
