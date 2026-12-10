# Changelog

All notable changes to this project will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.3] - 2026-12-10

### Documentation

- Added MONEI recommendation and comparison table in `README.md` explaining how Redsys merchants can either connect their existing Redsys TPV credentials to the MONEI Dashboard (for convenience, built-in fraud prevention, analytics and extra payment methods without changing banks) or use MONEI directly for more competitive rates via `medusa-payment-monei`.

## [1.2.2] - 2026-11-04

### Changed

- Updated MedusaJS dependencies to v2.22.3: `@medusajs/framework`, `@medusajs/cli`, `@medusajs/medusa` and `@medusajs/types` (peer dependency is now `^2.22.3`).
- No source changes were required: the plugin builds, typechecks and passes its full test suite against Medusa v2.22.3.

## [1.2.1] - 2026-11-02

### Changed

- Updated MedusaJS dependencies to v2.22.2: `@medusajs/framework`, `@medusajs/cli`, `@medusajs/medusa` and `@medusajs/types` (peer dependency is now `^2.22.2`).
- No source changes were required: the plugin builds, typechecks and passes its full test suite against Medusa v2.22.2.

## [1.2.0] - 2026-10-25

### Changed

- Updated MedusaJS dependencies to v2.22.1: `@medusajs/framework`, `@medusajs/cli`, `@medusajs/medusa` and `@medusajs/types` (peer dependency is now `^2.22.1`).
- Raised the Node.js engine requirement to `>=22.22.0`, as required by Medusa v2.22.
- Updated `redsys-easy` to `^5.3.2` and dev tooling (`typescript`, `vitest`, `@swc/core`, `@types/node`).
- Test assertions adapted to the stricter optional `data` typing in the new `@medusajs/types`.
- README prerequisites and persistence docs updated (payment session `data` is the source of truth since 1.1.3; the `redsys_payment_reference` table no longer exists).

### Acknowledgements

- Thanks to [TomatitoCodes](https://github.com/TomatitoCodes) for discovering and responsibly reporting the vulnerability in the webhook/HMAC authorization flow. His report led to the security hardening shipped in v1.1.1–v1.1.4, where a payment can only be authorized by an HMAC-verified, fully matching Redsys webhook instead of client-controlled session state.

## [1.1.4] - 2026-08-31

### Fixed

- Webhook no confirmaba el pago aunque Redsys lo autorizara:
  - `Ds_MerchantData` llega URL-encoded (el `|` como `%7C`); se decodifica antes de `split("|")`.
  - `paymentSessionService.update` se invocaba con firma incorrecta (`update(id, data)`); el servicio interno espera `update({ id, data })`. Sin esto, `webhookConfirmed` nunca se persistía y `authorizePayment` seguía en `PENDING`.

## [1.1.3] - 2026-08-31

### Fixed

- **Provider registration crash**: the plugin constructor accessed `container.pgConnection`, which the Payment module's awilix cradle cannot resolve (`AwilixResolutionError: Could not resolve 'pgConnection'`), so `pp_redsys_redsys` / `pp_redsys-bizum_redsys-bizum` were never registered. The reference/confirmation is now persisted in the Payment Session `data` field via the Payment module's internal `paymentSessionService` (accessible from the provider), which survives restarts and needs no direct DB access.

### Security

- `getWebhookActionAndData()` (after `redsys-easy` verifies the HMAC) retrieves the Payment Session and validates order, amount, currency, provider, merchant, terminal and transaction type against its data, then writes `webhookConfirmed: true` — the only code path that can set it.
- `authorizePayment()` returns `PENDING` until `webhookConfirmed` is true; it never trusts the stored `status` field.

## [1.1.2] - 2026-08-31

### Fixed

- Install-time `ERESOLVE` peer dependency conflict: the plugin no longer declares `@medusajs/medusa` as a peer dependency (aligned with the official `@medusajs/payment-stripe` convention). `Logger` is now imported from `@medusajs/framework/types`. Only `@medusajs/framework` is required as a peer, so `npm i` no longer forces npm to resolve Medusa's admin tree (and its `react-dom` requirement) in consumer projects.

## [1.1.1] - 2026-08-31

### Security

- `authorizePayment()` no longer authorizes `pending` (or forged `authorized`) sessions. A payment is only authorized after an HMAC-confirmed webhook that fully matches the stored payment reference.
- Webhooks are correlated with the real Medusa payment session ID (`payses_...`) instead of an artificial `redsys_*` ID, so Medusa's `processPaymentWorkflow` can find the payment/session.
- Webhook validation now checks order, amount, currency, provider, merchant, terminal and transaction type against the reference stored at `initiatePayment`/`updatePayment` time.
- A new `redsys_payment_reference` table (created lazily via `pgConnection`) prevents replaying previously confirmed `orderId`s.
- `generateOrderId()` now uses `node:crypto` `randomInt` instead of `Math.random()`.
- `getCurrencyNum()` throws on unsupported currencies instead of silently falling back to EUR.

### Fixed

- Webhook `Ds_Amount` (smallest unit, e.g. `"2550"`) is normalized back to the main unit (`25.5`) before being passed to Medusa.
- Webhook action is `AUTHORIZED` for preauthorizations (tx `1`) and `SUCCESSFUL` for immediate captures (tx `0`).
- Strict Redsys response-code validation: payment 4-digit codes 0000-0099, confirmation/refund code 900, cancellation code 400.
- `updatePayment()` generates a fresh `orderId` and keeps MerchantData at a fixed 3-position layout (`cartId|sessionId|orderId`).
- `refundPayment()` no longer accepts generic `00xx` codes.
- Storefront flow no longer creates the order before the payment (see `examples/storefront-redsys.md`).

## [1.0.12] - 2026-05-13

### Fixed

- Response code validation: payments now correctly accept codes 0000-0099 (was incorrectly validating)
- `isRedsysPaymentAuthorized()`: accepts codes 0-99 for payment authorization
- `isRedsysRefundOrConfirmationAuthorized()`: accepts code 900 for refund/confirmation
- `isRedsysCancellationAuthorized()`: accepts code 400 for cancellation
- Types: Updated `signatureVersion` comment to clarify actual signature uses HMAC-SHA256 (v1 identifier is returned by redsys-es library)

## [1.0.11] - 2025-10-15

### Fixed

- Webhook handler: FAILED webhook action no longer includes extra fields (Medusa types constraint)

## [1.0.0] - 2025-05-05

### Added

- Initial release of Redsys payment plugin for MedusaJS v2
- Redsys hosted payment page / TPV Virtual redirect flow
- One-step payment (immediate capture) with transactionType "0"
- Two-step payment (pre-authorization) with transactionType "1"
- Full and partial refunds via Redsys REST API
- Payment cancellation (void) support
- Webhook notification handling with HMAC-SHA256 signature verification
- Sandbox and production environment support
- Spanish error messages for Redsys response codes
- Comprehensive type definitions (RedsysOptions, RedsysPaymentSessionData)
- Utility modules for amount conversion, currency mapping, order ID generation, and error messages
- Unit tests with vitest, following Medusa v2 community patterns