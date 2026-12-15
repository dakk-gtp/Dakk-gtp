# DakGTV Studio — starter project

This is a deployable starter, not a finished commercial AI platform. It includes:
- Responsive frontend
- OpenAI text chat serverless endpoint
- Supabase email sign-up/sign-in
- UPI QR/deep-link display using the provided FamApp UPI ID
- Signed-in UTR submission saved as `pending`
- Supabase schema with user-scoped read policies

## Important limitations
- A UTR is not proof of payment. This project does **not** auto-approve payments.
- The personal FamApp UPI QR does not provide a verified payment webhook here. Confirm receipt in the account/payment history before manually approving a request.
- Admin approval endpoint/dashboard is intentionally not exposed in this starter. Add a proper authenticated admin workflow before accepting public payments.
- Image/video generation, PDF uploads, ad network, chat history and paid usage metering are not yet connected. Add provider APIs and review costs/policies before selling plans.
- Prices are proposed UI examples. Only Pro ₹99 and Power ₹199 have payment-request rows enabled in this starter.
- Because the UPI ID is shown on the payment page, confirm that the account holder permits its public commercial use before deployment.

## Setup
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. In Vercel, import this GitHub repository.
4. Add Environment Variables using `.env.example` as a checklist:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` (optional; defaults to `gpt-4.1-mini`)
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `UPI_ID` (confirm before public use; default currently matches the supplied screenshot)
   - `UPI_NAME`
5. Redeploy from Vercel.
6. Open `/` and create a user account. Confirm the email if Supabase email confirmation is enabled.
7. Test chat. OpenAI API billing/credits must be enabled separately.

## Security
- Never commit `.env` or API keys.
- Never expose the Supabase service-role key in frontend code.
- Rotate the previously exposed Gemini/API key.
- Do not grant Pro from a typed UTR. Verify actual incoming payment first.
- Add rate limiting, usage quotas, privacy policy, terms, support contact and refund/cancellation rules before public launch.

## Local development
Install Node.js, then:
```bash
npm install
npx vercel dev
```

The project uses Vercel serverless functions in `api/`.
