# Production WhatsApp readiness

The sender accepts PDF, Excel and Word as free-form replies only. It rejects a request before calling Meta if a recent signed inbound event cannot be verified from the database. The webhook records only the last inbound timestamp keyed by a sender-specific HMAC.

- Before enabling the UI, arrange a production webhook subscription for the company WhatsApp account. Keep staging delivery and verification intact.
- Configure the production company phone ID, company token, account ID, app secret and webhook verification token in the production project. Supply values through the approved secret manager.
- Apply the reply-window migration only after verifying the production backup and restoration baseline. Deploy the sender and webhook through the approved production deployment. The webhook must permit Meta's signed requests without a Supabase session, while the sender verifies the signed-in caller and administrator permissions.
- Confirm a real inbound message updates the reply window, and verify allowed and expired-window cases in the target environment. Verify PDF, Excel and Word with captions on desktop, mobile web and the production-signed Android build. Use test data.
- Confirm the production Android application identity, signing certificate and private update channel. This repository's existing staging wrapper points at staging. Keep the production sender disabled in the UI until the production configuration and verification are complete.
