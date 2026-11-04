# Merry Osiyan Agrotech

A responsive web application featuring an Apple-style **interactive scroll-driven video hero section** showcasing the journey of soybean seeds from soil to harvest, followed by a curated seed collection, About Us, enquiry form, and footer. Open `index.html` directly in any modern browser, or serve this directory with a local static server. All video assets, frames, fonts, and photos are included locally.

## Included Features

- **Interactive Scroll-Driven Video Hero**:
  - Scrubbing frame-by-frame synced directly to user scroll position.
  - Dual-engine rendering: HTML5 `<canvas>` high-speed frame drawing with `<video>` hardware fallback.
  - 4 synchronized storytelling stages:
    1. *01 Genesis*: Pure seed genetics & soil introduction.
    2. *02 Genetics*: Seed purity, Merry 85, JS 9305, JS 335, and 98%+ lab germination stats.
    3. *03 Growth*: Resilient canopy, drought resistance, and climate stability.
    4. *04 Harvest*: Bountiful field harvest, oil content, and direct crop exploration links.
  - Interactive HUD: Live timecode counter (`00:0X.X / 00:09.9`), stage milestone jumping buttons with animated progress fills, live scrub progress bar, Auto Play toggle, and Audio mute/unmute toggle.
  - Mobile responsive design down to 320px with smooth touch scrolling.
- Three product cards with large crop photography and the supplied varieties: soybean — Merry 85, JS 9305, JS 335; rajma — Lal, Chitra; wheat — Sharbati, Lokwan.
- All seeds / Truthful / Certified category controls that update visible category labels and the collection summary. All three crops are available in both categories according to the brief.
- Header and crop links that scroll to, and focus, the corresponding product card. Product browsing is independent of carousel rotation.
- Automatic rotation every seven seconds, with previous/next buttons, slide selection, pause/play, keyboard arrows, and horizontal swipe.
- Rotation pauses on hover, keyboard focus, and hidden browser tabs. Reduced-motion preferences disable automatic rotation by default.
- Mobile navigation with Escape support and responsive layouts down to 320px.
- About Us pairs a large farmer photograph with a short company introduction based on the supplied brief and a working link back to the seed collection.
- Responsive enquiry form with name, email, crop, crop-specific variety, seed category, and message. Required fields are validated, and the current preview displays a summary without sending or saving personal details.
- Forest green footer with brand identity, working section links, a Back to top link, and an automatically updated copyright year.
- Email and office-address placeholders in the footer. No phone number, phone field, or WhatsApp link is displayed, as requested.
- FSSAI, ISO, and organic badge layouts appear in the footer as requested, using generic line icons rather than official logos. The visible note “Certification details pending confirmation” identifies them as draft content. Exact ISO standards, organic schemes, certificate numbers, and verification links are not assumed.

All requested page sections are present. Exact certification details, flagship designations, and company contact details are still pending. No phone numbers, email addresses, street addresses, product pricing, technical specifications, certificate numbers, or company history have been invented. Email and office-address text is explicitly marked as placeholder content. Automatic enquiry delivery is not connected.

## Enquiry form and WhatsApp delivery

The form currently runs in preview mode: `data-endpoint=""` on `#enquiry-form`. Its button says “Preview enquiry,” and submission explicitly confirms that no message was sent. Preview data remains only in the current page; it is not transmitted or persisted.

Automatic delivery to the company's WhatsApp can be added using a server and the WhatsApp Business Platform. The receiving number does not need to appear on the website. The server integration, WhatsApp account configuration, recipient number, and any required approved message template remain to be supplied and implemented. Meta's official [template-message example](https://www.postman.com/meta/whatsapp-business-platform/request/o65u5m5/send-message-template-text) documents the messaging API.

When a real backend is ready, set `data-endpoint` to its same-origin path, such as `/api/enquiries`. The client then switches to “Send enquiry” and posts JSON containing `name`, `email`, `crop`, `variety`, `category`, and `message`. It shows success only for an HTTP success response containing `{"ok":true}`; errors preserve the visitor's fields. The server should acknowledge only after durably accepting the enquiry, validate fields, protect against abuse, and handle delivery failures. Keep WhatsApp credentials and the recipient number on the server, never in the website files. The static preview server does not provide this endpoint.

## Content still needed to finalize

- Which variety to highlight as the flagship for each crop, plus any technical product details.
- Approved logo, packaging, and company photography, if available.
- Certification assets and the exact FSSAI, ISO, and organic certification details. The brief's “Fassi” is assumed to mean FSSAI, pending confirmation. No certification seals or certificate numbers have been invented.
- Company email, office address, and the private WhatsApp destination and Business Platform setup for enquiry delivery; optionally, approved About copy.

## Placeholder photography credits

These are stock photos for the design draft, not photographs of the company's farms, staff, or actual seed lots. Replace them with company assets when available.

- Soybean field: [Kelly Sikkema on Unsplash](https://unsplash.com/photos/green-and-brown-plants-during-daytime-ettyLtH2GjU).
- Soybean product photo: [Polina Tankilevitch on Pexels](https://www.pexels.com/photo/photo-of-soybeans-in-white-ceramic-bowl-4518599/), used under the [Pexels License](https://www.pexels.com/license/). The display crop focuses on the beans.
- Rajma: [Zoshua Colah on Unsplash](https://unsplash.com/photos/a-pile-of-dried-red-kidney-beans-QTGbQFlTvb8).
- Farmer in a wheat field: [EqualStock on Unsplash](https://unsplash.com/photos/a-woman-standing-in-a-field-holding-a-plant-Q_qU3YDaPLA).
- Wheat product photo: [Life.Time.Values on Unsplash](https://unsplash.com/photos/golden-wheat-stalks-in-a-field-at-sunset-7ODSi5h6pOo).

The Unsplash source pages identify those images as free photos under the [Unsplash License](https://unsplash.com/license). Fonts are DM Sans and DM Serif Display from Google Fonts, distributed under the SIL Open Font License; license files are included in `assets`.

## Editing

- `index.html`: header, hero, seed navigation, product collection, About Us, enquiry form, and footer. The three `data-variety` lists contain the names supplied for each crop and populate the form's variety selector; `data-flagship` labels can identify the chosen flagship varieties. Update the footer certification badges and status note once exact details are supplied. The `.footer-contact` block contains email and address placeholders.
- `styles.css`: palette, typography, and responsive layout.
- `script.js`: slide copy, navigation, category selection, enquiry form validation and preview, optional server submission, and footer year.
- `assets/`: local images, fonts, and temporary brand mark.
