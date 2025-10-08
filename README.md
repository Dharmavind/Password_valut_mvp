# Password Vault MVP (Next.js + MongoDB)

Minimal privacy-first password vault MVP.

Features
- Password generator (length slider, include numbers/letters/symbols, exclude look-alikes)
- Simple auth (email + password)
- Vault items: title, username, password, URL, notes
- Client-side encryption: vault items encrypted in browser before sending to server (AES-GCM via Web Crypto)
- Copy-to-clipboard with auto-clear
- Basic search/filter
- Optional TOTP setup (server-side uses otplib). TOTP secret storage is encrypted server-side.

Tech
- Frontend & API: Next.js (pages) in JavaScript
- DB: MongoDB
- Auth: JWT (HttpOnly cookie)
- Crypto: Browser Web Crypto API for client-side encryption

How to run (locally)
1. Copy `.env.example` to `.env.local` and set MONGODB_URI and JWT_SECRET.
2. `npm install`
3. `npm run dev`
4. Open http://localhost:3000

Notes on crypto
- Client uses PBKDF2 to derive an AES-GCM key from the user's password (salted) and encrypts vault items before sending them to the server — server stores ciphertext only.
- Server never receives plaintext vault item fields.

Deliverables included in repo:
- Full Next.js app scaffold (JS)
- README and .env.example
- Simple modular code (pages/api routes, components, utils/cryptoClient.js)

Limitations / next steps
- For production, use HTTPS, stronger PBKDF2 parameters or Argon2, and careful key management.
- TOTP is implemented server-side (optional) and the secret is stored encrypted server-side. For full privacy-first TOTP you'd manage secrets client-side (out of scope for a quick MVP).

Enjoy — go rock it! ❤️‍🩹
