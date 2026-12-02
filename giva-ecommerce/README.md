# GIVA-Style Full-Stack Ecommerce Portfolio

Independent GIVA-inspired React and Express ecommerce demo. It is not an official GIVA website.

## Reference account

The supplied demo order is configured for phone:

`9560489607`

This number is also configurable through `REFERENCE_PHONE_NUMBER` in `backend/.env`.

## Reference order

- Order: `OD339068515100710100`
- Product: GIVA 925 Sterling Silver Charm Finger Ring
- Date: 5 November 2026
- Courier: Ekart Logistics
- Tracking: `FMPP4444789931`
- Status: Return Cancelled
- Price: ₹1,819
- Simulated discount: -₹1,819
- Final payable: ₹0

## Frontend

```bash
cd giva-ecommerce/frontend
npm install
npm run dev
```

Open `http://localhost:5179`.

## Backend

```bash
cd giva-ecommerce/backend
npm install
copy .env.example .env
npm run migrate
npm run seed:reference
npm start
```

Set `DATABASE_URL` and `DATABASE_SSL=true` for Neon PostgreSQL.
Render runs the migration and safe reference seed during deployment. The reference account is `9560489607` with password `Reference@123`; its sample order is stored in PostgreSQL and is visible only after login.

## Neon setup

1. Create a Neon project and database.
2. Copy the pooled PostgreSQL connection string to `DATABASE_URL`.
3. Run `npm run migrate`.
4. Run `npm run seed`.

The seed associates the reference order with `9560489607` only.

## Test authentication

- Reference login password: `Reference@123`
- OTP login also uses `/api/auth/request-otp` and `/api/auth/verify-otp`.
- Development OTP is included in the API response only when `NODE_ENV` is not `production`.
- Production requires an SMS provider implementation and credentials.

## Razorpay test mode

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.

Real Razorpay callbacks must verify the provider signature before changing payment status.

## Security

- JWT access/refresh authentication
- bcrypt password hashing
- OTP hashing and expiry
- auth middleware for private orders
- admin middleware for admin APIs
- user-specific order queries
- rate limiting on auth routes

## Deployment

Deploy frontend as a static Vite app and backend to Render/Railway.

Set frontend `VITE_API_URL` or reverse-proxy `/api` to the backend.

Set CORS, JWT secrets, Neon connection, Razorpay credentials, SMTP credentials, and SMS provider credentials in production.
