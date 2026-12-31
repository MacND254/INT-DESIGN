# Encryption Key & JWT Secret Backup and Rotation Guide

## 1. Critical Secrets
The Aurelia Interiors platform relies on two 32+ character secrets in environment variables (both in Vercel Production/Preview and local `.env`):

- `JWT_SECRET`: Signs and verifies HTTP-only admin session cookies and pending 2FA cookies (`HS256`).
- `ENCRYPTION_KEY`: Derives the 256-bit AES-GCM key (`src/lib/crypto.ts`) used to encrypt:
  - Admin `totpSecret` values in `admin_users`
  - SMTP gateway password (`smtpPassEncrypted`) in `studio_settings`
  - Social media access tokens (`tiktokAccessTokenEnc`, `instagramAccessTokenEnc`, `facebookAccessTokenEnc`) in `studio_settings`

## 2. Backup Procedure
1. Generate strong 64-character hex secrets:
   ```bash
   openssl rand -hex 32
   ```
2. Store a copy of the active `ENCRYPTION_KEY` and `JWT_SECRET` in an encrypted password manager / hardware vault outside the repository and outside Vercel.
3. Never commit `.env` or secret values to Git.

## 3. Zero-Downtime `ENCRYPTION_KEY` Rotation
`src/lib/crypto.ts` supports `ENCRYPTION_KEY_PREVIOUS` (comma-separated list of previous 32+ char keys) so existing secrets remain readable during rotation:

1. **Stage the previous key:**
   Add the current `ENCRYPTION_KEY` value to `ENCRYPTION_KEY_PREVIOUS` in Vercel (`vercel env add ENCRYPTION_KEY_PREVIOUS production`).
2. **Set the new primary key:**
   Generate a new 64-char hex key (`openssl rand -hex 32`) and update `ENCRYPTION_KEY` in Vercel.
3. **Redeploy:**
   Run `vercel --prod --yes` so the application loads both `ENCRYPTION_KEY` and `ENCRYPTION_KEY_PREVIOUS`.
4. **Re-encrypt all stored secrets under the new key:**
   Sign into `/admin/account` and click **Encrypt / Rotate Stored Secrets** (calls `POST /api/admin/security/rotate-secrets`), which decrypts every TOTP secret, SMTP password, and social token using `ENCRYPTION_KEY_PREVIOUS` (or upgrades any legacy plaintext TOTP secret) and re-encrypts it under the new `ENCRYPTION_KEY`.
5. **Remove `ENCRYPTION_KEY_PREVIOUS`:**
   Once rotation succeeds and is verified in the Audit Trail (`SECRETS_ROTATED`), remove `ENCRYPTION_KEY_PREVIOUS` from Vercel and redeploy.

## 4. `JWT_SECRET` Rotation
1. Update `JWT_SECRET` in Vercel (`openssl rand -hex 32`) and redeploy.
2. All existing admin session cookies will immediately be invalidated, requiring a fresh login with 2FA.
