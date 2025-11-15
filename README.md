# Munagod FX - NOWPayments Ready Deploy Package

This package contains a React frontend and a Node/Express backend prepared to use NOWPayments for crypto checkout and IPN webhook verification.

IMPORTANT: Do NOT put your NOWPayments keys directly into code. Use Vercel Environment Variables.

## Files
- frontend/src/MunagodFXSite.jsx  — React component (Tailwind style classes)
- frontend/package.json
- backend/server.js               — Express server with /api/create-payment and /api/ipn
- backend/package.json
- vercel.json                     — Vercel monorepo config
- README.md

## Deploy to Vercel (step-by-step)
1. Create a GitHub repository and push the entire folder contents (this package).
2. In Vercel, import the GitHub repo.
   - Vercel will detect a monorepo. Configure frontend to use `frontend` and backend to use `backend`.
3. In Vercel project Settings -> Environment Variables, set:
   - NOW_API_KEY = <your NOWPayments API key>
   - NOW_IPN_SECRET = <your NOWPayments IPN secret>
4. Deploy.
5. In NOWPayments dashboard -> IPN settings, set the callback URL to:
   - https://<your-backend-domain>/api/ipn
   Use the backend domain shown by Vercel after deployment.

## How it works
- Frontend calls `/api/create-payment` with price and email.
- Backend calls NOWPayments `/v1/payment` and returns invoice_url to the frontend.
- Buyer completes payment on invoice_url.
- NOWPayments sends IPN to `/api/ipn`.
- Backend verifies HMAC signature using NOW_IPN_SECRET and issues a license (stores in licenses.json).

## Testing
- After deployment, make a small test payment (use a small USD amount).
- Check Vercel logs for IPN requests and license issuance.
- View licenses at: https://<your-backend-domain>/api/licenses