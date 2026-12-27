---
title: "MCP is a distribution strategy"
slug: mcp-distribution-strategy
tags: [ai-assisted-development, product-strategy]
publish_date: 2026-12-30
cover_image_prompt: |
  A full explainer infographic in the style of a colourful, cheerful, hand-drawn line-art poster on light cream paper. Title at the top in friendly hand-lettered text: "MCP is a distribution strategy". A central block labelled "One product" connects upwards through four colourful lanes labelled "Screen", "API", "CLI" and "MCP + skills" to simple icons for a browser window, scripts, a terminal and an AI tool. Two shared foundation layers run beneath all four lanes, labelled "Sign-in: who is acting" and "Governance: what is allowed, what was done, how to stop it". A closing hand-lettered line at the bottom: "One product, every way in". Bright coral, turquoise, sunny yellow, leaf green, sky blue, and warm orange accents, with dark legible lettering, rounded boxes, lively arrows, and friendly icons. Happy, welcoming, and energetic; not institutional, clinical, or ominous. No people, no photographic elements, no logos, and no watermark.
linkedin_url:
---

The best SaaS today is fully integrated. You can reach it from a screen, an API, a command line or the AI tool you already work in, and it is the same product each time. That last one is why MCP is a distribution strategy.

MCP is another layer that builds on your APIs, so it is fair to ask what it offers over the API alone.

The first answer is discovery. An API assumes a developer who has read the documentation. An MCP server tells an agent which tools exist and what each one is for, at the moment the agent needs them. That only helps if you tailor it. Exposing every endpoint as a tool hands the agent your documentation problem.

The second is skills. A tool wraps the API. A skill explains how to use the tools: which one comes first, what to check, what a good result looks like. Bundle the two and the agent arrives knowing how the job is done.

It is still a feat to add MCP to any product. An existing tech stack may put up many barriers, as older tech may have never been designed to support it, and reading about it only gets you so far. The protocol is still moving too. In March 2025 it [replaced the way remote servers connect](https://modelcontextprotocol.io/specification/2025-03-26/changelog). In July 2026 it [removed sessions altogether](https://modelcontextprotocol.io/specification/2026-07-28/changelog) and marked more features for removal.

But the moment you have MCP with proper OAuth in place, your product is immediately accessible from Claude, ChatGPT, and every other platform that supports the protocol. Your users and partners don't need to learn your UI. They don't need to context-switch to your dashboard. They interact with your product from inside the tools they're already using.

This is a distribution strategy, not just an engineering decision.

I wrote about the go-to-market bottleneck: engineering ships faster than sales, support, and partners can absorb. Every new feature requires demos, training, documentation, hand-holding. MCP changes that equation. Partners integrate without learning your platform. Users automate without reading your docs.

I would even say it replaces your release notes. A new tool shows up when the agent next looks, with a description of what it is for. Do it right and the agent will be asking your customer to upgrade, because it has found a better feature for the job in front of it. It is your customer success rep.

That reach has a price. Software is now acting inside your product, for your customers, while nobody is looking at a screen.

A unified robust and secure auth layer is critical to support MCP at the pace the industry is going. It's the prerequisite that makes MCP viable as a real distribution channel. One auth layer, one token flow, and the screen, the API, the command line and MCP all benefit. And it helps distinguish between human actors and AI actors either operating autonomously or on someone's behalf.

On top of auth sits a governance layer, with four questions to answer:

- **Who is acting?** A person, an agent on that person's behalf, or an agent working alone.
- **What may it do?** Which actions it can take, and which ones, such as that upgrade, wait for a person.
- **What did it do?** A record that your customer can read.
- **How do you stop it?** Disconnecting one agent should not lock its owner out.

A skill can tell an agent how to behave. The permissions and the record have to hold when it doesn't. The protocol will not do all of this for you: agent identity is still a priority on its [roadmap](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/), not a finished feature.

If your product has an API, pick one job a customer would hand to an agent. What would that agent need to find, need to know, and be allowed to do?
