# Pie Club — Pizza Delivery Full-Stack Application

**OIBSIP_WebDevelopment_8** · Web Development and Designing · Level 3, Task 1

[Browser simulation](https://oibsip-pie-club-as369.vercel.app) · [Implementation report](REPORT.md) · [Short preview](walkthrough.mp4)

## Objective

Connect customer ordering, staff fulfilment and ingredient inventory in one pizza delivery application.

## Steps performed

1. Built a four-step configurator, server-side pricing and a review screen.
2. Implemented account verification, role checks, inventory reservations and order updates.
3. Tested separate customer and staff sessions with local MongoDB, simulated checkout and a file mailbox.

## Tools used

React, Vite, Node.js, Express, MongoDB, JWT, Nodemailer, node-cron, Razorpay test integration.

## Outcome

The local test confirmed one stock deduction per order and a low-stock alert. The public preview is browser-only. SMTP delivery and Razorpay test checkout still need external verification.

## Project notes

Oasis Infobyte · Web Development and Designing · Level 3 · Task 1

[Interactive demo](https://oibsip-pie-club-as369.vercel.app) · [Local walkthrough](walkthrough.mp4) · [Phone](screen390.jpg) · [Tablet](screen768.jpg) · [Desktop](screen1440.jpg) · [Kitchen](kitchen.jpg)

## Choose a mode

- **Public preview** uses a browser-only simulation. Choose a pizza, customise it, review the sample address and simulate success. Open Kitchen view to move orders through the queue. Customer view → Orders shows the result. Data stays in this browser. No authentication, email, deliveries or charges. Build with npm run demo and serve preview/ as a static directory.
- **Local integration test** uses Express and a real MongoDB replica set with mock checkout and a file mailbox. This is the mode shown in the recording.
- **Connected test mode** uses SMTP and Razorpay test checkout. It requires your own credentials and an always-running Node server for the scheduled worker. These external integrations were not verified against live accounts.

## Start the full stack

Use Node 24 and a dedicated MongoDB replica set that supports transactions. For a fresh local database start mongod with --replSet rs0 and initialise it once with rs.initiate() in mongosh.

1. Run npm ci. Copy .env.example to .env and set MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD (12+ characters) and JWT_SECRET (generate with openssl rand -hex 32). Keep secrets out of Git.
2. For local testing add LOCAL_TEST=1 and keep the loopback origin. For connected mode omit LOCAL_TEST and configure SMTP_URL, MAIL_FROM, RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Use test keys with automatic capture and set ORIGIN to the exact HTTPS site without a trailing slash.
3. Run npm run build and npm start. Open http://127.0.0.1:3100 locally. Register a customer and open the verification link from the latest .mail entry or your email. The reset or resend form handles forgotten passwords and unverified addresses.
4. In another browser profile open Staff login in the footer. Use the configured admin credentials. Staff can update inventory counts, per-item thresholds and order stages.

## Behaviour and checks

The server calculates prices, reserves stock in a transaction and deducts it once on confirmation. A scheduled worker checks stale reservations and low stock every minute (five seconds locally). A captured payment must match the gateway order, amount and currency. The customer dashboard polls every four seconds. The four pizza photographs are AI-generated serving illustrations.

With a disposable LOCAL_TEST server running, run node --env-file=.env test.js from this directory. The test creates a customer and order and changes Classic stock. It checks verification, reset, authorisation, double confirmation, stock counts, delivery status and a local low-stock notification. Never use a shared database for this test.

This is an internship build. Before taking real orders, implement webhook reconciliation for late captures, refunds, durable email retries, distributed rate limits and deployment monitoring. Do not use real payment details.

[Checkout integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) · [SMTP](https://nodemailer.com/smtp.html) · [Scheduler](https://nodecron.com/)
