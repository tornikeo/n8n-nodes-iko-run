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

## Verified Node publishing checklist (n8n Cloud)

1. Push this repository to GitHub (`tornikeo/n8n-nodes-iko-run`).
2. Add your `NPM_TOKEN` repository secret in GitHub Actions.
3. Create a GitHub Release (`v0.1.0`) to publish to npm with cryptographic provenance (`npm publish --provenance --access public`).
4. Submit the package at the [n8n Creator Portal](https://creators.n8n.io/) for Verified Community Node review.
