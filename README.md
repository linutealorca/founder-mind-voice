# Ennada Nadakkudhu Inga?! — Oru Founder-in Mind Voice

A single static landing page. It tells a frustrated Tamil founder's marketing story in Tanglish, using his sarcastic mind voice and Tamil comedy meme stickers.
The page has no logo and no agency branding. There's no build step.

## Run locally
```
cd D:\tealorca\10_Tanglish_Founder_Landing
python -m http.server 8799   →  http://localhost:8799
```

## Page flow
1. **Preloader**: "Wait pannunga sir…" (the bar stalls on purpose)
2. **Hero**: "Product semma. Customer varala." plus the *Yennada nadakkuthu inga* sticker and looping phone notifications
3. **Marquee**: meme dialogues
4. **Oru founder-oda oru naal**: a day from 6 AM to midnight, one sticker per moment. Pinned horizontal scroll on desktop
5. **Meme wall**: 9 sticker cards. Click a card to flip it from the meme to the real problem behind it
6. **Mind voice vs Reality**: a toggle switch
7. **Damage meter**: a 10-item quiz. The sticker changes with the score (Aahaan → Is it → Pesitu iruken mama → Shock ayiten → Yennada nadakkuthu inga)
8. **Plan**: 4 steps and a before/after
9. **FAQ**
10. **AAHAAN.**: the final CTA

## Stickers
`assets/img/stickers/*.jpg` were cut from the reference sheet the manager shared (17 stickers, each named after its dialogue).
They're only about 177×264 px, so they look soft when enlarged. Swap in high-res originals under the same file names and nothing else needs to change.

## Before going live
- `assets/js/main.js` → `CONFIG.whatsappNumber`: set it, e.g. `"919876543210"`. Until then, the WhatsApp buttons only scroll to the final section.
- `<meta name="robots" content="noindex">` is set in `index.html`. Remove it at launch.
- Self-host GSAP, ScrollTrigger and Lenis, or add SRI hashes to their script tags.
- The stickers show caricatures of real actors. Clear usage rights before running this as a paid ad or public campaign.
