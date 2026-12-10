---
title: "A debt is not a limit"
slug: a-debt-is-not-a-limit
platform: linkedin
tags: [software-engineering, ai-assisted-development, personal-practice]
publish_date: 2026-12-07
cover_image:
cover_image_prompt: |
  A full explainer infographic in the style of a colourful, cheerful, hand-drawn line-art poster on light cream paper. Title at the top in friendly hand-lettered text: "A debt is not a limit". Two labelled columns: on the left, a card titled "Specification debt" reading "Could have been said. Say it, and it closes."; on the right, a card titled "Specification limit" reading "Resists being said at all. No prompt closes it." Beneath them, a single connecting diagram: an author's head with a thought bubble made of many small connected dots labelled "the weave", next to a reviewer's head trying to reconnect only a few of the same dots. A boxed callout titled "What changed" reading "The tooling didn't get worse. The precondition it depended on disappeared." A closing hand-lettered line at the bottom: "A limit doesn't need a longer prompt. It needs a different catch." Bright coral, turquoise, sunny yellow, leaf green, sky blue, and warm orange accents, with dark legible lettering, rounded boxes, lively arrows, and friendly icons. Happy, welcoming, and energetic; not institutional, clinical, or ominous. No people, no photographic elements, no logos, and no watermark.
cover_post: |
  When I designed and wrote a system myself, the act of writing it made me think: every factor, every choice, every case beyond the one I'd stated, including the ones I never stated. Working with AI, a lot of that goes missing. The output is fast, tested, on point, exactly scoped to what I asked, sometimes with a little extra I didn't. I keep being surprised afterwards by what isn't there, because it felt too obvious to need saying.

  I don't have the fix. I have a better account of why the obvious fix won't work.

  New piece on why code review depended on something that just quietly disappeared, and why that isn't the same problem as needing a better prompt.
linkedin_url: https://www.linkedin.com/feed/update/urn:li:share:7535245249594712064
---

When I wrote a system myself, writing it was where the thinking happened. The edge cases, the choices, the things too obvious to state.

With AI, that thinking happens out of sight. The output is fast, tested, and exactly what I asked for. I keep being surprised by what is missing, because I assumed it, the way I assume the floor will hold when I stand on it.

Code review never worked alone. It leaned on an author who had built a mental model by writing the change. Take away the writing and review is asked to do something it was never able to do.

What is missing comes in two kinds. A debt could have been said. Say it in a better prompt and the gap closes. A limit is so obvious to anyone who does the work that nobody writes it down, and you only find out you knew it when someone gets it wrong. A longer prompt does not close that.

Treat a limit as a debt and you keep writing longer specifications and keep being surprised.

I do not have the mechanism that catches a limit. The first step is telling the two apart.
