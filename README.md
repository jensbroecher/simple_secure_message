# Simple Secure Messenger

Serverless, peer‑to‑peer messaging in the browser using WebRTC DataChannel and symmetric encryption with a shared contact key. No backend required — copy/paste signaling is used to establish the connection.

## Overview
- Peer‑to‑peer messaging via WebRTC DataChannel.
- Symmetric encryption using a shared key you set per contact.
- Copy/paste signaling for the WebRTC offer/answer (no signaling server).
- All contacts and messages stored locally in your browser (IndexedDB).
- Works as a static site; can be hosted on GitHub Pages or any static host.

## Features
- Contacts list with per‑contact shared key.
- Encrypted messaging; click any bubble to copy its ciphertext.
- Paste encrypted: add messages received via other channels.
- Collapsible WebRTC panel to save space while chatting.
- RTC debug indicators in header: data channel state and last error.
- "Send Ping" test button to validate the receive path.
- Timestamps below each message bubble.

## Quick Start
1. Clone or download this repository.
2. Start a local static server (for example):
   - `python3 -m http.server 8000`
   - Open `http://localhost:8000/` in your browser.
   - Alternatively, open `index.html` directly, but some browsers limit features when opened via `file://`.
3. Optionally host on GitHub Pages by serving the repo’s root as a static site.

## Usage

### Set up contacts and keys
- Add a contact with the input in the left sidebar and click `Add`.
- Select the contact and set a shared key in `Set contact key`, then `Save Key`.
- The same key must be set by your peer on their side (you can use `Copy Key` to share it out of band).

### Connect peers (copy/paste signaling)
There are two roles: Initiator (Invite) and Joiner (Join). Both sides use the WebRTC panel.

1) Initiator
- Click `Invite` to prepare a new peer connection.
- Click `Create Offer`.
- Wait for ICE gathering to complete (status shows "Gathering ICE candidates…" and then finishes).
- Copy the `Offer (copy to peer)` text and send it to the Joiner.

2) Joiner
- Click `Join` to prepare a new peer connection.
- Paste the Initiator’s offer into `Remote Offer`.
- Click `Create Answer`.
- Wait for ICE gathering to complete.
- Copy the `Answer (copy to peer)` text back to the Initiator.

3) Initiator completes
- Paste the Joiner’s answer into `Remote Answer`.
- Click `Accept Answer`.
- Once connected, the header shows `DC: open` and messages can be sent.

Notes
- Always share the final offer/answer after ICE gathering completes; early copies often cause stalled connections.
- Some networks/NATs require a TURN server; this app uses direct P2P and may not connect reliably without TURN on restrictive networks.

### Send messages
- Type in the composer and click `Send`.
- If the data channel is open, the ciphertext is sent to the peer and the plaintext is stored locally.
- Click any message bubble to copy its ciphertext.
- Use `Paste Encrypted` (panel) to store a received ciphertext from any external channel.
- The timestamp appears under each bubble.

### WebRTC panel controls
- `Invite` / `Join` to start a session.
- `Create Offer` / `Create Answer` / `Accept Answer` for the signaling steps.
- `Hide Panel` to collapse the WebRTC section while chatting.
- Header includes `DC: …` for data channel state and `Err: …` for last error.
- `Send Ping` sends a timestamped encrypted test message to verify connectivity.

## Troubleshooting
- Data channel state not `open`:
  - Confirm both sides pasted the final ICE‑complete offer/answer.
  - Re‑try Invite/Join and signaling steps cleanly.
  - Some NATs/firewalls need TURN; without it, connections can stall.
- Messages not decrypting:
  - Ensure both sides use the same contact key string.
  - Try copying the ciphertext from the bubble and pasting via `Paste Encrypted` to verify decryption locally.
- Parse errors:
  - The app falls back to treating incoming text as raw ciphertext if JSON parsing fails.
- General errors:
  - Use the header `Err: …` indicator for recent errors.

## Data and Security Notes
- Storage: Contacts and messages are stored locally in your browser (IndexedDB).
- Encryption: Symmetric encryption with the shared contact key using the included `SimpleCrypto` library.
- Audit: This project is for learning and convenience; it has not been security‑audited. Do not rely on it for high‑risk communications.

## Development
- Core files:
  - `index.html` — UI layout and styles.
  - `ssm_app.js` — app logic, WebRTC flow, encryption, IndexedDB.
  - `SimpleCrypto.min.js` — bundled crypto helper library.
- You can run any static server to develop locally.

## License
No license has been specified. If you plan to contribute or redistribute, please open an issue to discuss licensing.