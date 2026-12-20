# Design System: TuneUp
## 1. Visual Theme & Atmosphere
A music editorial, not a link directory. Deep zinc gallery, cinematic artist photography, quiet typography and restrained bronze. Density 3, variance 7, motion 3. A direct path from profile to listening; mobile gets the same content in a deliberate sequence.
## 2. Color Palette & Roles
- Night zinc #151517 — canvas.
- Raised zinc #202023 — artwork and listening rows.
- Porcelain #F5F4EF — titles and high-contrast text.
- Silver #B6B5B9 — secondary text.
- Line #39393D — structural outlines.
- Brushed gold #D7AC73 — single accent, active states and focus. No neon or saturated gradients.
## 3. Typography Rules
- Display: Instrument Serif when available, otherwise a distinctive editorial title through clean sans-serif, weight 500, tracking -0.055em; clamp(3rem,7vw,6rem).
- Body: Geist/Outfit, system fallback; 1rem, line-height 1.55; max 65ch.
- Studio: exclusively sans; mono for numbers. No Inter or generic serif.
## 4. Components
- Artwork: actual artist media; fallback typographic record sleeve, never a fabricated photograph. Clean spatial separation, 4:5 editorial crop.
- Listening buttons: 64px minimum height, brand-neutral platform labels and recognizable small monochrome marks; right arrow. Gold focus rings, tactile transform.
- Share button: outlined, 48px minimum, native share or copy. 
- Studio: labeled inputs, inline errors, simple separated sections and live public preview links. Loading placeholders reserve space.
## 5. Layout
Desktop asymmetrical 5:6 artist artwork and content; 1120px maximum. Top masthead with wordmark and share action. Mobile below 768px stacks artwork then title and listening options; 44px minimum targets, no horizontal overflow, min-height 100dvh. Release library uses a vertical editorial list.
## 6. Motion
Opacity/transform only; staggered reveal under 300ms, weighty eased press. No continuous distraction; subtle shimmer only while loading, respect reduced motion. No layout-affecting animation.
## 7. Never do
No pure black, neon glows, emojis, fake stats, generic 3-card grids, gradient headlines, overlapping text, filler copy, custom cursors, generic serif, Inter, broken stock photos or centered desktop hero. 

## 8. Public profile refinement
A compact, top-aligned image/content split eliminates blank space even with many destinations. Artist heading is fluid to its content column (2–3.25rem), not the viewport; Mehak Thakur fits on one line on ordinary desktop and mobile widths, and longer names can wrap naturally. Match each row to the selected color scheme with restrained provider tints and a clear Listen action. Group YouTube and social/website destinations under Watch & follow, and affiliate commerce in its own Shop block. Provider recognition is an explicit exception to single-accent guidance: color only small icon tiles with familiar provider hues, not the whole canvas. Use lightweight local service-inspired pictograms rather than third-party logo assets or hotlinked images. Touch targets stay above 44px; long labels wrap instead of shrinking.

## 9. Coordinated light and dark palettes
- Dark: night zinc (#151517) canvas, raised zinc (#202023) cards, porcelain (#F5F4EF) text and muted raised actions (#303035). Provider tint 7% on the card, 12% on hover. Amber commerce surface (#28241E) with ochre border (#51422F); no large white cards.
- Light: warm paper (#F7F6F3) canvas, white (#FFFFFF) cards, charcoal (#252426) text and mist (#EEECE7) actions. Provider tint 3% on the card, 7% on hover. Warm commerce surface (#F8EFDF). Use darker bronze (#835B2D) for focus and interactive accents.
- Both: keep saturated recognition colors confined to small provider icon tiles; coordinated social, music and shop surfaces throughout. The public header theme control starts from system preference, persists an explicit choice locally, and uses the same visual rhythm on mobile. Studio stays dark.
