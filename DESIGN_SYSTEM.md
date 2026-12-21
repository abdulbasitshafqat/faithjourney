# Faith Journey — Quiet Rhythm

The selected visual direction is a calm, app-first spiritual companion inspired by `design-reference-quiet-rhythm.png`.

## Principles

- Use warm ivory in day mode and midnight forest in night mode.
- Use antique gold for emphasis, progress, active navigation and sacred moments—not for large decorative gradients.
- Prefer editorial hierarchy, generous breathing room and thin dividers over nested cards.
- The home screen prioritizes the next prayer, continued Quran reading and a gentle evening suggestion.
- Arabic uses Amiri, Urdu uses Gulzar, interface copy uses Lora, and display headings use Playfair Display.
- Keep primary actions obvious and touch targets at least 44px.
- Preserve full parity between day and night themes.
- Keep the product private, ad-free and free of manipulative engagement patterns.

## Shared building blocks

- `AppPage`, `PageIntro`, `SectionHeading`: consistent page structure.
- `.fj-surface`: raised reading or tool surface.
- `.fj-eyebrow`: compact contextual label.
- `.fj-list-row`: divider-based list layout.
- `.fj-text-link`: low-noise secondary action.

New sections should reuse these primitives and the semantic theme tokens in `src/app/globals.css`.
