---
title: Relay, spending rules for AI agents that Solana enforces
date: 2026-11-29
summary: Relay lets an AI agent spend money from an account under limits the Solana program itself checks, instead of holding a private key. Version 0.1 runs on Devnet, with an SDK, a CLI, an MCP server and a dashboard.
tags: Relay, Solana, Rust, AI agents
---

If you give an AI agent a wallet's private key, you've given it everything in that wallet. If you put rules in a dashboard or a server in front of it, those rules are only as strong as that server. I wanted the rules to live where the money is.

Relay is my answer: an owner deposits tokens into an **Execution Account** and gives an agent a narrow, revocable allowance. When the agent asks for something outside that allowance, the Relay program on Solana refuses it. The check happens on-chain, so there's nothing off-chain to bypass.

## What the program checks on every request

- The account is active and the agent is authorised, not revoked and not expired.
- The operation is allowed and the target program is approved. In version 1 that means SPL Token transfers.
- A nonce, so the same request can't run twice.
- The token and the recipient are on the approved lists.
- The amount fits the per-transaction limit, the daily limit and the vault's balance.

Every payment also carries a purpose, like "invoice #1042", and can carry a hash of the agent's reasoning. Both are stored on-chain with the record.

## Beyond hard limits

- **Asking for more:** above its own limit, an agent can request a bigger payment. The tokens move only when the owner approves it on-chain.
- **A circuit breaker:** a cap on what all agents together can spend in a day. A payment that would cross it freezes the whole account instead of paying.
- **The owner stays in charge:** they can withdraw at any time, even while the account is frozen, revoke agents, and hand over ownership in two steps. An optional guardian key can only freeze the account or revoke agents.

## Seeing it on Devnet

The demo runs a full story against the live Devnet program, and every line is a real transaction you can open in Solana Explorer:

- an agent pays 20 within its limits, and it goes through;
- it tries 100 against a limit of 50, and the program refuses it;
- it tries to pay an address that isn't approved, and the program refuses it;
- it asks for 80, the owner approves, and the payment goes through;
- with the breaker at 60, a payment of 50 goes through and the next one of 20 freezes the account;
- a revoked agent tries to pay 1, and the program refuses it.

## Everything around the program

The program is written in Rust with Anchor, with its policy engine as a separate pure-Rust module that has unit and property tests. The program itself has 54 tests. Around it:

- a TypeScript SDK and a Python SDK, checked against the same test fixtures;
- a `relay` command-line tool;
- an MCP server, so an agent like Claude can use Relay through tools instead of raw transactions;
- an off-chain runtime that submits transactions, indexes activity and sends signed webhooks, without ever being an authority;
- Relay Studio, a dashboard with a landing page, sign-in and a self-serve Devnet sandbox.

Getting Studio onto Vercel took a run of small commits. Solana's JavaScript libraries mix module formats in ways serverless runtimes dislike, so many of the later commits are small fixes to how modules load.

## Status

Relay is version 0.1, live on Solana Devnet, and open source under Apache 2.0. It has not been audited, so it isn't for real money yet. The code is at [github.com/amoomustakim-hue/relay](https://github.com/amoomustakim-hue/relay).
