# 3D Animation Site – v5 (vollständig lokalisiert) · 2025-09-09

## Start
```bash
npm install
npm run dev
# http://localhost:3000 → redirect auf /de
```

## Vollständige i18n
Alle Seiten und der QuoteWizard sind lokalisiert (DE/EN/FR).
- Texte: `messages/*.json`
- Home/Services/Work/Contact/Quote: lesen die jeweiligen Texte via `getDictionary(locale)`
- QuoteWizard: bekommt `t.qw` als Prop und nutzt ausschließlich diese Strings (inkl. Ja/Nein).

## Clips
- Lege deine MP4s in `public/clips/`  (0121-0240.mp4, 0830.mp4, headset0001-0180.mp4)
- Loop: RAF‑Loop in `components/ClipStripe.tsx` (sprung ~60ms vor Ende)

### FFmpeg
- Faststart (verlustfrei):
```bash
for f in public/clips/*.mp4; do
  ffmpeg -y -i "$f" -map 0 -c copy -movflags +faststart "${f%.mp4}.tmp.mp4" && mv "${f%.mp4}.tmp.mp4" "$f"
done
```
- Re-Encode (1:1, 30fps, ohne Audio):
```bash
ffmpeg -i "EINGABE.mp4" -vf "fps=30,scale=1080:1080:force_original_aspect_ratio=cover" -pix_fmt yuv420p -profile:v high -level 4.1 -g 60 -keyint_min 60 -an -c:v libx264 -crf 20 -preset medium -movflags +faststart "public/clips/AUSGABE.mp4"
```