---
title: "Old code isn't good or bad. It depends what kind of old it is."
slug: code-rot-invariant-vs-drift
subtitle: "Six distinct ways code actually rots, and why the argument over whether it should"
platform: linkedin
tags: [software-engineering, engineering-process]
publish_date: 2026-12-11
cover_image: code-rot-invariant-vs-drift.png
cover_image_prompt: |
  A full explainer infographic in the style of a colourful, cheerful, hand-drawn line-art poster on light cream paper. Title at the top in friendly hand-lettered text: "Old code isn't good or bad. It depends what kind of old it is." A central comparison splits into "Invariant" on the left, shown as a stable block whose contract and need still hold, and "Drift" on the right, shown as six connected fault cards labelled "Environment moved", "Implicit dependency broke", "Business need changed", "Ignorant surgery", "Knowledge left", and "Accepted decay". A compact question box reads "Is this path even used?". Add a small source box reading "Concepts: Parnas; Hyrum Wright; Hunt and Thomas; Diane Vaughan; bus factor research". A closing hand-lettered line at the bottom: "Age is not the diagnosis. Find what moved." Bright coral, turquoise, sunny yellow, leaf green, sky blue, and warm orange accents, with dark legible lettering, rounded boxes, lively arrows, and friendly icons. Happy, welcoming, and energetic; not institutional, clinical, or ominous. No people, no photographic elements, no logos, and no watermark.
cover_post: |
  "This code hasn't changed in twenty years" gets used two opposite ways: as proof it needs rewriting, or as proof it's good. Neither is right on its own. It depends what kind of old it is.

  Java kept its "runs almost forever" promise and broke its "runs anywhere" one. The code that assumed the second promise now has to be rewritten, not because it was wrong, but because the ground under it moved.

  Some code is a genuine invariant and never has to change. Some code drifts. Six distinct reasons for the drift, from broken environmental promises to the one person who held it all in their head leaving.

  New piece on why code actually rots, and why "it's old" was never a real answer either way.
linkedin_url: https://www.linkedin.com/feed/update/urn:li:share:7535259524497137664
---

"This code hasn't changed in twenty years" gets used two opposite ways. Some people mean it as an indictment: the code is old, it must be rewritten. Others mean it as a badge of honour: the code has survived that long, which proves how good it is. The honest answer is neither. It depends.

Java made two promises: your code keeps working, almost forever, and it runs on anything. It kept the first and broke the second. Supported platforms narrowed over the years, and code that quietly depended on running everywhere now has to be rewritten, not because it was wrong, but because the environment it assumed stopped existing. Hyrum's Law sharpens this further: once enough people depend on a piece of software, every observable behaviour becomes someone's dependency, whether or not it was ever promised. Some of what breaks was an explicit contract. A lot of it was never a contract at all. It was just something that happened to be true, and someone built on it anyway.

This isn't a Java story. COBOL, Delphi, Fortran, Perl, anyone who has maintained code in a language whose ecosystem moved on knows the same shape of problem. Some code is a genuine invariant. It encodes something that will not change, and it never has to be rewritten, no matter how old it gets. Code cannot rot on its own, that is a claim the people who insist on rewriting everything like to make, and it does not hold. What actually happens is narrower: code drifts away from what the business needs, or the environment it depended on moves out from under it, or both.

Parnas gave the second failure a name in 1994: "lack of movement", software losing fitness simply because the world around it changed, with no defect in the code itself. That is precisely the Java case. He also named a separate failure: "ignorant surgery", the structural decay that comes from someone patching code they do not fully understand. That is not environment drift. That is a knowledge problem showing up as an architecture problem, one patch at a time.

There is a version of that knowledge problem that needs no bad patch at all. A codebase can be technically sound and still become unmaintainable the day the one person who held its invariant in their head leaves, and everyone else becomes too afraid to touch it. That is the bus factor. It is not a code failure, an environment failure, or an architecture failure. It is a failure to keep the knowledge anywhere other than one person's head.

There is also a purely social mechanism, independent of all of the above. Hunt and Thomas named it "broken windows" in The Pragmatic Programmer: one unrepaired defect signals that nobody is watching, and licenses the next person to leave their own mess. The same shape shows up outside software entirely, in what Diane Vaughan called normalisation of deviance after the Challenger disaster, a small deviation gets accepted once, then again, until it is simply how things are done. Code does not need a technical reason to decay. Sometimes it just needs permission, granted once and never revoked.

None of this tells you which piece of code in front of you is the invariant and which is the drift. Long tech-debt lists tend to rot themselves, the same way the code does. Low test coverage hides the actual risk instead of showing it. And the sharpest version of the question, is the path with the bug even used, is not something you can usually answer just by looking. I would rather ask it than pretend there is a tidy framework underneath it. What would you add to the list of reasons code actually rots?
