# Screenshots

All shots are in place. The page references these exact filenames:

| File | Screen | Format |
|------|--------|--------|
| `space.png` | Current Mix → Space (the room) | PNG — flat dark UI |
| `mixer.jpg` | Mixer (home) | JPEG — photographic forest background |
| `focus-setup.png` | Focus Session setup | PNG — flat dark UI |
| `session.jpg` | Active Session — Focus | JPEG — photographic background |
| `sleep.jpg` | Active Session — Sleep | JPEG — photographic background |
| `protect.png` | Protect Focus sheet | PNG — flat dark UI |
| `complete.png` | Session Complete | PNG — flat dark UI |

Full-resolution originals live in `originals/` (not referenced by the page —
you can delete the folder before deploying, or keep it; it just adds repo weight).

## Replacing a shot

Take the new screenshot (iPhone 16 Pro simulator, `Cmd+S`), then downscale it
to 880px wide so the page stays fast:

```bash
# flat UI screens → PNG
sips --resampleWidth 880 new-shot.png --out focus-setup.png

# photographic screens → JPEG
sips --resampleWidth 880 -s format jpeg -s formatOptions 82 new-shot.png --out mixer.jpg
```

The page degrades gracefully: a missing file shows a labeled placeholder
instead of a broken image.

Tip: also export a composed 1200×630 banner as `landing/og-image.png`
for social link previews.
