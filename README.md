# Ennada Nadakkudhu Inga?! · feed99.studios

A feed99.studios sub-site: a single static landing page that tells a frustrated Tamil founder's marketing story in Tanglish, through his sarcastic mind voice and Tamil comedy meme stickers, and ends with feed99.studios as the fix. There's no build step.

## Run locally
```
cd D:\tealorca\10_Tanglish_Founder_Landing
python -m http.server 8799   →  http://localhost:8799
```

## New version: the story + likes game (`game/`)
A separate version at `game/` (local: http://localhost:8799/game/). The main page above is untouched.
It follows the approved narration PDF (`inventory/v3-part1/Part1_Narration_and_Framework.pdf`) and its Story Spine, in three parts shown in the header (Story · Game · Solution):
- **Part 1 · Kadhai:** the PDF's 10 screens, word for word: "Oru chinna kelvi. Unga business super-ah?" → "Aamaa. Super dhaan!" → happy clients (review card cycles kadai / office space / wellness / real estate) → "Aana…" → the 3-likes post → "Periyamma liked your post." → the competitor's reel (2,30,000 views) → "Ennada nadakkudhu inga?!" → "Idhu unga kadhai dhaana?" → "Yen ippadi nadakkudhu?" (typed out), which leads into the game. One scroll, swipe or ↓ key = one screen; items appear about a second apart; nothing moves by itself.
- **Part 2 · Game (because of that…):** pick your business, then 4 rounds, one decision each (what to post, ₹5,000 on ads, answering "Price enna?", how often to post). Every line adapts to the business picked. Targets are 1,000 likes, 100 shares and 25 clients, reachable only with all 4 right. A score card shows the result.
- **Part 3 · Theervu (until finally…):** "Business problem illa. System problem." (random post, plan illa, system illa) → feed99.studios, with four small live mock-ups (story reels, smart ads, fast WhatsApp replies, monthly plan) → a dark closing card with WhatsApp, share-your-score and play-again.
- **Look:** the same design as the main Tamil founder page: halftone paper, turmeric sunbursts (hook and feed99.studios screens), thick plum outlines and hard shadows, Baloo Thambi 2 / Figtree / Kalam (mind voice) / Luckiest Guy, comedy stickers and Fluent 3D emoji. Motion: word-by-word pop-in, a 3D sphere of feed99.studios reel thumbnails that bursts on scroll and returns as a cloud around the competitor's reel, wobbling stickers, counters, four small live mock-ups. The white "premium" version is kept in `inventory/v5-premium/`.
- Files: `game/index.html`, `game/game.css`, `game/game.js`, `game/media/` (two clips and `t/`, 32 reel thumbnails from feed99.studios' own clips). The earlier candy-arcade game is kept in `inventory/v4-candy-game/`, and the white premium version in `inventory/v5-premium/`.
- `CONFIG.whatsappNumber` in `game/game.js` is still empty; until it is set, the WhatsApp button shows a short note.

## Story: a Tamil movie (v10)
The page plays like a film "presented by feed99.studios". The founder is the hero and feed99.studios is the team that walks in after the interval. A story rail at the top shows the current reel and the founder's stress level, which drops to "Relief" when feed99.studios arrives. Every refresh starts from the top (the loader and title card), even from a #section link.

0. **Studio ident (loader)**: "feed99.studios presents · Padam start aagudhu…". Each caption stays up about 2.5 s.
1. **Title card (hero)**: the poster. "Product super hit. Marketing flop." (the climax pays it off: "Ippo marketing-um super hit."). Starring: Neenga. Notification toasts show one at a time for about 3.6 s each.
2. **Reel 01 · Hero intro**: offline king vs online missing. Villain entry: "plan illaadha marketing".
3. **Reel 02 · Struggle**: a founder's day. Desktop keeps the pinned horizontal scroll. On phones the section pins and the cards form a deck: each scroll down lifts the front card and tucks it behind, and scrolling up reverses it.
4. **Reel 03 · Damage report**: the 10-point check, redesigned as a "Marketing health report" signed by feed99.studios. It has a gauge, a verdict sticker and a feed99.studios prescription (℞). On phones a sticky score bar follows you.
5. **INTERVAL**.
6. **Reel 04 · Mass entry**: the feed99.studios wordmark slams in, then the line and the 3 pillars. It replays every time you scroll into the section, from above or below. Line: "Hero neenga dhaan. Naanga unga team."
7. **Reel 05 · The plan**: 3 moves. Each one ends a pain from Reel 02 and lists the services it covers as chips.
8. **Reel 06 · Proof**: the Tier-2 Rising Startup Summit, Erode. The numbers count up.
9. **Climax**: AAHAAN. The founder's phone six months later (bookends the hero toasts), then the CTA. A slim footer signs off: wordmark, tagline, "© 2026 feed99.studios · The AI-native marketing agency · A Tealorca company".

## Rich emoji
Every emoji on the page is swapped at load for a Microsoft **Fluent Emoji 3D** image from `assets/img/emoji/` (96 px PNG, MIT licence, © Microsoft Corporation). The swap is done by `richEmoji()` / `EMO` in `main.js`. To use a new emoji, download it from github.com/microsoft/fluentui-emoji into that folder and add it to the `EMO` map. Without JS, the normal system emoji show.

## Branding
The feed99.studios wordmark is built in HTML/CSS (`.f99`), with the same construction as the main site's logo: Bricolage Grotesque, red 99, a dot, and light "studios". The dot is red on turmeric backgrounds. Use the wordmark wherever the name appears in the copy. Favicons are copied from the main site.

## Inventory
`inventory/v1/` is the full first version: 9 memes, Mind voice vs Reality, the damage-meter quiz, the 4-step plan, before/after, and the FAQ. It's kept as a library of sections for other pages and concepts. Open it at http://localhost:8799/inventory/v1/

## Before going live
- `assets/js/main.js` → `CONFIG.whatsappNumber`: set it, e.g. `"919876543210"`. Until then, the WhatsApp buttons only scroll to the final section.
- `<meta name="robots" content="noindex">` is set in `index.html`. Remove it at launch.
- Self-host GSAP, ScrollTrigger and Lenis, or add SRI hashes to their script tags.
- The stickers show caricatures of real actors. Clear usage rights before running this as a paid ad or public campaign.
