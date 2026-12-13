# n8n-nodes-iko-run

Community node for [Iko Run](https://iko.run) (`iko.run`): publish static HTML pages and compressed images to live `*.iko.run` URLs with no signup and no API key.

Includes `usableAsTool: true`, so you can attach **Iko Run** directly as an **AI Agent Tool** in n8n workflows.

## Operations

- **Publish HTML**: `POST /v1/sites` (optional custom `slug` and `ttl_seconds`; returns `url`, `qr_url`, `slug`, and private `edit_key`)
- **Update HTML**: `PUT /v1/sites/{slug}` using `edit_key` (uploaded site images stay attached)
- **Upload Image**: `PUT /v1/sites/{slug}/assets/{path}` (PNG/JPEG/WebP/GIF `<= 400 KB`, from binary field or base64)
- **Delete Site**: `DELETE /v1/sites/{slug}` using `edit_key`

## Install in self-hosted n8n

In n8n, open **Settings -> Community Nodes -> Install** and enter:

```
n8n-nodes-iko-run
```

## Ready-to-import n8n Workflow Templates

These JSON templates in `templates/` use standard built-in n8n HTTP Request / AI Agent Tool nodes, so they work on both **n8n Cloud** and **self-hosted n8n** immediately:

1. `templates/1-ai-agent-webpage-publisher.json`: Chat Trigger + AI Agent that builds and publishes responsive HTML pages to `iko.run` and returns the live URL + QR code.
2. `templates/2-daily-digest-to-live-page.json`: Scheduled RSS digest compiled into a clean HTML page and published with a 7-day TTL (`ttl_seconds=604800`).
3. `templates/3-telegram-bot-prompt-to-website.json`: Telegram bot that turns any prompt into a live mobile-friendly webpage and replies with the URL + QR code.

## Verified Node publishing checklist (n8n Cloud)

1. Push this repository to GitHub (`tornikeo/n8n-nodes-iko-run`).
2. Add your `NPM_TOKEN` repository secret in GitHub Actions.
3. Create a GitHub Release (`v0.1.0`) to publish to npm with cryptographic provenance (`npm publish --provenance --access public`).
4. Submit the package at the [n8n Creator Portal](https://creators.n8n.io/) for Verified Community Node review.
