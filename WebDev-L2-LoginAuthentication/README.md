# Folio — Login Authentication System

**OIBSIP_WebDevelopment_7** · Web Development and Designing · Level 2, Task 4

[Open site](https://oibsip-folio-auth-as369.vercel.app) · [Implementation report](REPORT.md) · [Short preview](walkthrough.mp4)

## Objective

Restrict dashboard access to authenticated users and revoke sessions on logout.

## Steps performed

1. Implemented registration with server-side validation and unique usernames.
2. Stored password hashes and issued a new session cookie after login.
3. Tested direct access, duplicate registration, expiry and reuse of a logged-out session.

## Tools used

Node.js, Express, SQLite, Argon2id, Helmet, browser cookies.

## Outcome

The local SQLite implementation passed integration tests. The hosted demo uses private Vercel Blob storage and test credentials only.

## Project notes

Oasis Infobyte · Web Development and Designing · Level 2, Task 4

## Run locally

Install Node.js 24 and npm. From this folder run:

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000 and select Create account. Use a test username (3–32 ASCII letters, digits or underscores) and a unique demo password (8–128 characters including a digit). Sign in to see the dashboard. Logout removes the session and returns to login.

## Implementation

Express renders HTML and serves one stylesheet. SQLite stores case-insensitive unique usernames, Argon2id password hashes and expiring session records. The browser receives an HttpOnly, SameSite=Strict cookie. The server stores a digest of its random token, checks the dashboard on each request and invalidates the token on logout. Sessions expire after 30 minutes. Registration and login share a limit of 20 attempts per IP per minute.

This is a loopback-only HTTP assignment. Public hosting would require HTTPS, secure cookies, configured trusted origins and a deployment review. Keep folio.sqlite private. The database is created automatically and excluded from version control.

## Verification

Run `npm test` for the integration test. It uses port 8146 and a fresh in-memory database. Browser testing covered all three pages at 11 viewport sizes, invalid entries, duplicate registration, failed login, refresh, logout, reuse of a revoked session and expiry.

[Desktop login](login1440.jpg) · [Mobile registration](register390.jpg) · [Tablet dashboard](dashboard768.jpg) · [Walkthrough](walkthrough.mp4)

[MDN cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies) · [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
