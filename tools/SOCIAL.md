# PHARPRO social posting (Buffer)

- Buffer organization: "My organization" (id 6b124616b881013c440f8d5f), timezone Asia/Amman.
- Channels: LinkedIn page PHARPRO Consultation Company (6b1246a88541f09ecb3ce1f7), Facebook page Pharpro Consultation Company (6b1246e38541f09ecb3ce335), Instagram business phar.pro (6b1247ec8541f09ecb3ce945).
- Cadence: Sunday, Tuesday, Thursday at 15:45 Amman time, all three channels, scheduled to publish automatically (owner request, 4 Dec 2026).
- Posts are scheduled with mode customScheduled; the owner can review them in Buffer (Publish > Queue). Never use shareNow.
- Free Buffer plan: max 10 scheduled posts in the organization.
- Images: 1080x1350 cards made with tools/social_card.py, saved in images/social/<slug>.png, pushed to main (Cloudflare deploys in ~2 min) before the post is created. Instagram requires an image.
- Links: full URL with utm_source=linkedin|facebook, utm_medium=social, utm_campaign=<topic>. Instagram captions use short links (pharpro.co/register, /maco, /sops or pharpro.co/insights) because links are not clickable there.
- Style: series names "Pharma 30 Seconds Training" (practical tips) and "Pharma Real World Stories"; English on LinkedIn; English + short Arabic summary on Facebook and Instagram; 4–10 hashtags ending with #PHARPRO.
- Rules: never mention competitors or Agon; no invented testimonials, client names, statistics or credentials; facts must match the site.

## Weekly mix and formats (owner request, 4 Dec 2026)
Each week: 1 carousel, 1 tip image, 1 product or training post; a short Reel every second week (on the product/training or tip slot). Pick the format that fits the content:
- Tip image: tools/social_card.py (single 1080x1350 card).
- Carousel: tools/social_carousel.py make(slug, slides) -> PNG slides + PDF. LinkedIn: one `document` asset (the PDF, with title and thumbnailUrl = slide 1 PNG). Facebook and Instagram: the PNG slides as several image assets (max 10).
- Product or training post: tools/social_flyer.py flyer(...) in the style of the Dec 2026 CSV training flyer (navy hero, red price band, cards, chips, CTA box). Use images/social/assets/trainer-photo.jpg as `photo` for training posts. Only use `strike` for a real regular price (e.g. 300 JOD regular vs 250 JOD early bird), never for a "bought separately" comparison.
- Existing website images (e.g. images/csv-sop-kit-preview.png, images/sops/<slug>.png, images/maco-calculator-summary.png) can be used when they fit; Instagram needs 4:5 to 1.91:1, so pad or crop to 1080x1350 first.
- Reel: tools/social_reel.py render(scenes, out.mp4) (1080x1920, 30 fps, silent AAC track); see tools/examples_maco_reel.py. Instagram: metadata.instagram.type "reel", shouldShareToFeed true; Facebook: metadata.facebook.type "reel"; LinkedIn: plain video post.
- Video upload (updated 24 Dec 2026): create_post now takes media by Buffer asset id. Upload each file with upload_asset `url`. pharpro.co answers 403 to Buffer for MP4 files, so upload videos from https://raw.githubusercontent.com/Mohammadhawawdeh/pharpro/main/images/social/<file>.mp4 (works, status "ready"). Images and PDFs upload fine from pharpro.co URLs.
- Flyers supplied by the owner (e.g. images/social/csv-training-dec-2026-flyer.png) are used as-is on LinkedIn and Facebook; for Instagram split them into 4:5 slides.

## Ready, not yet posted (as of 24 Dec 2026)
- IQ/OQ/PQ carousel: images/social/iq-oq-pq-carousel/ (6 PNG slides + iq-oq-pq-carousel.pdf), facts from insights/iq-oq-pq-guide.
- GxP Determination SOP (SOP-VA-008, USD 250) Reel: images/social/gxp-determination-sop-reel.mp4 (21 s), script tools/examples_gxp_sop_reel.py; page resources/csv-sop-kit/gxp-determination/.
