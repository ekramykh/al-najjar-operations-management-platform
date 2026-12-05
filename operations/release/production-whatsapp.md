# Production WhatsApp readiness

The sender submits PDF, Excel and Word as free-form replies. Meta enforces the customer service window and a closed-window response returns HTTP 409. Outbound sending does not depend on a webhook subscription. The webhook records only the last inbound timestamp keyed by a sender-specific HMAC when configured.

- Verify the company WhatsApp sender can send a document within the customer service window and that Meta refuses a free-form reply outside it. Keep staging delivery and verification intact.
- Configure the production company phone ID, company token, account ID, app secret and webhook verification token in the production project. Supply values through the approved secret manager.
- Apply the reply-window migration only after verifying the production backup and restoration baseline. Deploy the sender and webhook through the approved production deployment. The webhook must permit Meta's signed requests without a Supabase session, while the sender verifies the signed-in caller and administrator permissions.
- Verify PDF, Excel and Word with captions on desktop, mobile web and the production-signed Android build. Use test data. If enabling the optional webhook, confirm an inbound message updates the reply-window record.
- Confirm the production Android application identity, signing certificate and private update channel. This repository's existing staging wrapper points at staging. Keep the production sender disabled in the UI until the production configuration and verification are complete.
