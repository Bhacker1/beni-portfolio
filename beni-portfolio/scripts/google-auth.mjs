#!/usr/bin/env node
/**
 * One-time OAuth bootstrap.
 *
 * Run with:  npm run google:auth
 *
 * Spins up a tiny local server on http://localhost:53682 (avoids colliding
 * with the dev server on 3000), opens the Google consent screen, captures
 * the auth code, exchanges it for a refresh token, and prints the result
 * so you can paste it into .env.local.
 */

import { google } from "googleapis";
import http from "node:http";
import { URL } from "node:url";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// Load .env.local manually so we don't depend on next.
function loadEnv() {
  const file = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
  }
}
loadEnv();

const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error(
    "\n  ✗  Missing GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET in .env.local\n",
  );
  console.error(
    "     Create them in Google Cloud Console first — see .env.example.\n",
  );
  process.exit(1);
}

const PORT = 53682;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;

const oauth2 = new google.auth.OAuth2(clientId, clientSecret, REDIRECT_URI);

const authUrl = oauth2.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: [
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/calendar.readonly",
  ],
});

console.log("\n  Opening Google consent screen in your browser…");
console.log(`  If it doesn't open, paste this URL manually:\n\n  ${authUrl}\n`);

// Best-effort browser open (macOS / Linux / Windows).
const opener =
  process.platform === "darwin"
    ? "open"
    : process.platform === "win32"
      ? "start"
      : "xdg-open";
spawnSync(opener, [authUrl], { stdio: "ignore", shell: true });

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (url.pathname !== "/callback") {
      res.writeHead(404).end();
      return;
    }
    const code = url.searchParams.get("code");
    if (!code) {
      res.writeHead(400).end("Missing ?code");
      return;
    }
    const { tokens } = await oauth2.getToken(code);
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(`
      <html><body style="font-family:system-ui;padding:48px;max-width:560px;margin:0 auto">
        <h2>✓ Connected</h2>
        <p>You can close this tab and return to the terminal.</p>
      </body></html>
    `);
    console.log("\n  ✓  Got refresh token. Paste this into .env.local:\n");
    console.log(`  GOOGLE_OAUTH_REFRESH_TOKEN=${tokens.refresh_token ?? "(none — re-run with prompt=consent)"}\n`);
    if (!tokens.refresh_token) {
      console.warn(
        "  ⚠  No refresh token returned. Revoke access at\n" +
          "     https://myaccount.google.com/permissions and re-run.\n",
      );
    }
    server.close();
    process.exit(0);
  } catch (err) {
    console.error("  ✗  OAuth failed:", err.message);
    res.writeHead(500).end(err.message);
    server.close();
    process.exit(1);
  }
});

server.listen(PORT, () => {
  console.log(`  Waiting for callback on ${REDIRECT_URI} …`);
  console.log(`  (make sure this exact URI is in your OAuth client's redirect list)\n`);
});
