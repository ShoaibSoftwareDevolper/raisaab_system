# Reel 05 — logo-only revision ready

[Preview/download](http://127.0.0.1:3400/?video=f6d94c1f-efb0-431c-969e-cdadb8b48d55).

User approved v5 otherwise and requested removal of only the small upper-right corner logo. This revision sets `cornerLogo.show=false`; the large ending logo remains. Framing, text, diagrams, cuts, grade and sound are unchanged. The final AAC stream is bit-identical to v5.

Delivery remains exactly three media files in `public/assets/clients/coachtaf/deliverables/reel05/`: final edited MP4, clean muted MP4, clean voice WAV. Only the final MP4 was replaced. Clean/voice SHA-256 hashes match v5. Metadata stays here in `delivery.json` and `qa-report.json`.

Final picture: 82.2 s / 2466 frames, 1080×1920/30 fps. Technical QA passed: -14.0 LUFS / -1.3 dBTP. Actual export frames at 12, 31.7 and 80.4 seconds confirm corner absence and retained outro logo. Local preview and byte-range streaming verified. No full realtime viewing or subjective audio audition claimed. V5 was approved except for this requested change; no separate v6 user approval is assumed.

Evidence and resumable render recipe: `review-v6/`. Baseline source/metadata snapshots: `review-v6/baseline-v5/`. Do not blindly rerun historical revision scripts.
