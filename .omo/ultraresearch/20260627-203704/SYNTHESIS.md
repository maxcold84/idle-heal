# Cats & Soup Research Synthesis

Access date: 2026-06-27

## Core Read

The reference game is a cozy idle collection game. Its official surface emphasizes a peaceful setting, automatic cat activity, low-pressure relaxation, distinct cats, cosmetic personalization, soft sound, ongoing events, and light tycoon progression.

For this project, the right translation is not forest soup production. The right translation is underwater cats returning from expeditions, growing an aquarium, collecting creatures, improving gear, and decorating a calm tank.

## Sources

1. https://www.catsnsoup.com/
   - Official homepage. Confirms cozy idle positioning, peaceful forest framing, cats cooking soup, Kiki/star-cat origin story, named cat profiles, update/news surface, and cozy lofi/event branding.
2. https://play.google.com/store/apps/details?hl=en_US&id=com.hidea.cat
   - Official Google Play listing. Extracted 2026-06-27 by direct text fetch. Confirms cat raising, distinct breeds, costumes/accessories/clothes, photos, fish-fed hearts, BGM/ASMR, idle resource collection, recipes/facilities, events, and offline tags.
3. https://apps.apple.com/us/app/cats-soup/id1581431235
   - Official App Store listing. Extracted 2026-06-27 by direct text fetch. Confirms 100+ cats, cook/decorate/chill positioning, costumes, photos, fish-fed hearts, BGM/ASMR, facilities, recipes, events, miniroom customization, cooking/rest facilities, attendance events, and current update cadence.
4. https://catsnsoup.blogspot.com/2026/06/little-trunk-shop-guide.html
   - Official Cats & Soup Blogger support guide. Confirms Little Trunk Shop, past event item resale, scheduled shop windows, once-daily call, refresh, and slot expansion.
5. https://catsnsoup.blogspot.com/p/list-of-items-appearing-in-little-trunk.html
   - Official shop item policy. Confirms seasonal filtering, only unowned items appearing, equal chances for many items, gem purchases, and exclusions for collaborations/passes/special channels.
6. https://catsnsoup.blogspot.com/p/rate-of-appearance.html
   - Official probability page. Confirms Observatory cat type/star/skill replacement and published appearance rates.
7. https://catsnsoup.blogspot.com/p/observe-star-appearance-rate.html
   - Official probability page. Confirms Observe Star seasonal item pool, guaranteed observation count, season duration, and item removal after obtain.
8. https://catsnsoup.blogspot.com/2026/04/blog-post_2.html
   - Official miniroom/showroom guide in Japanese. Confirms miniroom presets, showroom registration, tags, likes, 14-day sharing, deletion scheduling, saving other rooms, and applying owned furniture only.

## Feature Taxonomy

### Idle Production

Official source pattern: cats automatically cook and collect resources while the player idles. The player grows facilities/recipes rather than constantly controlling action.

Project translation:
- Keep expeditions as the primary production task.
- Add long-term cat and equipment growth so every expedition feeds a visible progression track.
- Add aquarium passive income modifiers from discovered creatures and decorations.

Do not copy:
- Forest cooking facilities or recipe names.
- Fast-click tycoon pressure.

### Cat Identity And Growth

Official source pattern: individual cats have visible identity. Store listings emphasize breeds, costumes, naming, photos, fish-fed hearts, and many cats.

Project translation:
- Add per-cat level and affection.
- Use research points to train cats.
- Use creature discoveries and expeditions as affection inputs.
- Show cat job/title/personality flavor in the existing Cats panel.

Do not copy:
- Exact breeds, names, costumes, or paid cosmetics.
- Large 100+ cat roster scope.

### Equipment And Facilities

Official source pattern: recipes and facilities are obtained from resources. Version history adds new cooking/rest facilities over time.

Project translation:
- Upgrade existing three equipment items first.
- Use equipment levels to alter depth, oxygen, duration, discovery, research, and shell rewards.
- Keep facilities represented as aquarium/decor progression rather than adding a production-building grid yet.

Do not copy:
- Cooking/rest facility names from Cats & Soup.
- Complex facility tree before tests and save migration are stable.

### Collection And Discovery

Official source pattern: collection is central. The reference game has cats, items, seasonal items, miniroom furniture, and observable probability tables.

Project translation:
- Keep creature discovery as the collection spine.
- Add milestone rewards for 3, 6, 9, and 12 discovered creatures.
- Add decoration unlocks tied to biomes and creature counts.
- Consider a gentle pity/guarantee only if discovery frustration appears in QA.

Do not copy:
- Probability tables, observatory draw mechanics, or seasonal item lists.

### Decoration And Rooms

Official source pattern: minirooms/showrooms let players save, share, tag, like, and apply rooms, with owned furniture constraints.

Project translation:
- Add local aquarium decoration placement and presets.
- Only owned decorations can be placed.
- No online showroom in this plan.
- Add a small layout list or slot grid, not a full editor.

Do not copy:
- Global showroom, likes, codes, online sharing, or scheduled deletion.

### Events And Shops

Official source pattern: support pages and store listings show attendance events, Workshop on Wheels, pop-up stores, Little Trunk Shop, past-event item resale, refreshes, and slot expansion.

Project translation:
- Add local cozy event cards with non-expiring goals such as "Complete 2 coral expeditions" or "Place 1 decoration".
- Rewards use shells, research, or decoration unlocks.
- Keep event data static in code for MVP.

Do not copy:
- Ads, gems, paid passes, limited-time pressure, shop schedules, or slot expansion monetization.

### Sound And Relaxation

Official source pattern: the store listings emphasize ASMR/BGM, cooking sounds, playlist choice, and official cozy lofi content.

Project translation:
- Add soft local audio cues for claim, upgrade, discovery, and decoration placement.
- Keep reduced-motion and no-audio-safe behavior.
- Avoid loud success/failure audio.

Do not copy:
- Official music, sound assets, or brand audio.

## Fit Against Current Project

Current project already has the right base:
- Local-first idle loop and save system.
- Expedition claim/reward flow.
- Aquarium passive income and offline reward.
- Creature dex.
- PixiJS scenes and DOM panels.
- No ads, payments, premium currency, login requirement, or external art assets.

Primary missing pieces:
- Tests.
- Save schema migration for richer progression.
- Cat leveling/affection.
- Equipment upgrades.
- Aquarium decoration placement.
- Local event/milestone layer.
- Real audio feedback.

## Recommended Plan Direction

Build one coherent "cozy progression layer" in this order:

1. Test and save foundation.
2. Cat growth and equipment upgrades.
3. Aquarium decorations and collection milestones.
4. Local mini-event cards.
5. Audio and visual polish.
6. Production preview browser QA.

This gives the user the feel of Cats & Soup without copying protected content or importing live-ops/monetization baggage.

## Gaps And Cautions

- App Store and Google Play copy changes over time. This synthesis uses text extracted on 2026-06-27.
- Official Blogger support pages include monetized/live-service mechanics. They are useful taxonomy, not implementation requirements.
- The current app has optional PocketBase sync surfaces, but this plan should remain local-first unless the user asks for server authority.
