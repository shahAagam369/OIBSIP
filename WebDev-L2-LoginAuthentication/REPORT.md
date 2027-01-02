# Login Authentication System — Implementation report

OIBSIP_WebDevelopment_7 · Level 2 / Task 4

Restrict dashboard access to authenticated users and revoke sessions on logout.

## User flow

### Sign in

The example uses a username and password. A visitor without an account can open registration from the link beneath the form.

### Validation

A short password fails on the server. The page states the rule and lets the visitor try again without creating a partial account.

### Account created

Successful registration returns to the login form. Creating the record and starting an authenticated session are separate steps.

### Dashboard

The dashboard shows the signed-in username and session duration. Logging out removes server-side access and sends the browser back to login.

## Implementation notes

### Request checks

Both forms validate incoming fields on the server. Login uses one failure message for an unknown username or incorrect password.

[View server.js](server.js#L74)

### Account storage

The local build stores an Argon2id hash in SQLite. A unique name constraint also catches duplicate attempts that differ only in capitalisation.

[View server.js](server.js#L84)

### Session creation

After verifying the password, the server generates a fresh random token. The cookie holds the token and the local database stores its digest.

[View server.js](server.js#L92)

### Protected route

The dashboard requires an active session. Logout removes it and clears the browser cookie. The hosted version uses private Blob storage instead of SQLite.

[View server.js](server.js#L102)

## Result and limitations

The local SQLite implementation passed integration tests. The hosted demo uses private Vercel Blob storage and test credentials only.

[View the project notes](README.md)
