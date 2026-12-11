# Higgsfield brief: visuals for the Strategy Review PDF (v1)

**PDF:** `public/assets/clients/coachtaf/docs/Coach-Taf-Strategy-Review-v1.pdf`
**Source:** `clients/coachtaf/strategy-review/report.html`

The v1 PDF already works with real photos only. Higgsfield is optional and is for polish.

## Rules
- **Never generate or alter Taf's face or body.** Manual §23 says: "Do not use AI-generated likenesses without approval". This is the same rule we are recommending to him.
- Taf appears **only** in his real photos and real video frames. On those, Higgsfield may only **upscale**. Check the face is unchanged before use.
- Generated scenes contain **no people, no text and no logos**.
- **Style for every prompt:** quiet premium editorial; off-white #F6F4EE; muted sage green #4D6B55 accents; soft natural light; matte finish.
- Save outputs to `public/assets/clients/coachtaf/images/report/`.

---

## A. Upscale real photos (no generation)
| # | File | Action | Use in PDF |
|---|---|---|---|
| A1 | `web/coach-photos/coach-alley-waistcoat.jpg` (320×320) | Upscale 4×, faithful, no face changes | Spare portrait (p5 or p12) |
| A2 | `web/coach-photos/coach-navy-polo-table.jpeg` (800×1066) | Upscale 2×, faithful | p12 (currently used, slightly soft) |
| A3 | `web/coach-photos/coach-hand-on-head-closeup.png` (737×727) | Upscale 2×, faithful | p14 round portrait |

## B. Generated scenes (no people)
Use any photoreal image model.

**B1: Phone mockup for the series and A/B pages (p8)**, 4:5
> Two modern smartphones lying side by side on warm off-white linen, screens facing up and evenly lit plain white, soft diffused daylight from the left, subtle shadows, a sprig of olive leaves at the edge, muted sage-green and ivory palette, premium editorial product photography, top-down, no text, no logos, no people

We insert two real Reel 01 frames into the screens ("about him" hook vs "to him" hook).

**B2: Launch-event room, illustrative (p9)**, 3:2
> An intimate community hall set for an author conversation, two upholstered armchairs angled towards each other, small round table with two cups of tea and a hardback book, rows of empty chairs softly out of focus, warm afternoon light through tall windows, ivory walls, muted sage-green accents, calm documentary photography, no people, no text, no signage

If used, label it *"Illustration"* in the PDF. After 19 Dec, swap in real launch photos.

**B3: Batch-shoot desk (p13)**, 4:5
> A tidy wooden desk prepared for a filming day, small tripod with a phone, a lavalier microphone, a printed script with pencil notes, a cup of tea, a closed laptop, soft window light, off-white and sage-green palette, quiet editorial still life, shallow depth of field, no people, no readable text

**B4: Planner for the 90-day roadmap (p14)**, 16:9
> A linen-bound planner open on an off-white table, blank pages, a fountain pen and a small sprig of olive, morning light, muted sage-green ribbon bookmark, minimal premium still life, top-down, no text, no people

**B5: Background texture (any page)**, 297:210
> Subtle off-white handmade paper texture with very faint warm grain and a barely visible sage-green tint at one edge, even lighting, seamless, no objects, no text

---

## Placement plan
| PDF page | Now | With Higgsfield |
|---|---|---|
| p8 Series + A/B | Text cards | B1 with two real Reel 01 frames |
| p9 Launch | Book-with-tea photo | B2 (labelled), replaced by real launch photos after 19 Dec |
| p12 Inputs | Navy polo photo | A2 upscaled |
| p13 Workflow | Real Reel 01 frame | Keep the frame; add B3 as a small inset |
| p14 Roadmap | Round portrait | A3 upscaled; optional B4 strip |

## After the images are ready
Put them in `images/report/` and update `report.html`. Re-render with:

```bash
google-chrome --headless=new --no-sandbox --allow-file-access-from-files --no-pdf-header-footer --virtual-time-budget=5000 --print-to-pdf=public/assets/clients/coachtaf/docs/Coach-Taf-Strategy-Review-v1.pdf "file://$PWD/clients/coachtaf/strategy-review/report.html"
```
