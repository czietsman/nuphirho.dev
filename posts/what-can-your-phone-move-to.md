---
title: "What can your phone move to?"
slug: what-can-your-phone-move-to
platform: linkedin
tags: [security, cryptography, resilience]
publish_date: 2026-12-05
cover_image:
cover_image_prompt: |
  A full explainer infographic in the style of a colourful, cheerful, hand-drawn line-art poster on light cream paper, square format. Title at the top in friendly hand-lettered text: "What can your phone move to?". A friendly cartoon phone stands at a row of five doors labelled "P-384", "RSA", "Ed25519", "ML-DSA" and "P-256"; four are gently closed and the P-256 door is open. A small sign reads "tested on one phone". Warm and playful, not institutional, clinical, or ominous.
linkedin_url: https://www.linkedin.com/posts/christo-zietsman_my-phone-offered-me-a-security-update-this-share-7534902130403557376-ro_f/
---

My phone offered me a security update this morning, in a week of talk that the elliptic curve P-256 may be in trouble.

So I tested what passkeys my phone could create. I asked for P-384, RSA, Ed25519, and all three sizes of the post-quantum signature ML-DSA. It refused each one. It created P-256.

I installed the update and tested again. Nothing had changed.

I have seen no published method that breaks P-256, so I am not panicking. But I learned that on my current setup I could not choose to move, even if I wanted to. I depend on Samsung and Google for this, and many parts have to line up before anything changes for me.

What does yours support? Do you know, or are you assuming?
