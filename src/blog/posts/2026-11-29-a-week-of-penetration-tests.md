---
title: A week of penetration tests, and why Claude Code lost its shell
date: 2026-11-29
summary: Both Cravvingss and SheDrives went through penetration tests this week. Here is what they found, how each fix works, and a smaller decision about the AI that fixes our bugs.
tags: Security, Cravvingss, SheDrives, Claude
---

Both products I work on had penetration tests this week. Every finding below is fixed and deployed. I'm writing them up because most of them aren't exotic: they're the kind of mistake that's easy to make in any codebase that moves fast.

## Guessable four-digit codes

Cravvingss hands food over with a four-digit code: the customer gives it to the rider at the door, or to the stall at the counter. There was no limit on wrong attempts, so someone patient could try all 10,000 codes.

Now every wrong code is counted with an atomic increment before the comparison, so parallel guesses can't share one attempt. Five wrong codes lock that order for 30 minutes and alert the admins. The sign-in code had the same weakness in a subtler form: attempts were stored by reading a value and writing it back, so guesses sent at the same moment all counted as one. They now have their own counter, too.

## Features we removed instead of fixing

Two findings were in features that weren't pulling their weight, so we removed them:

- **An AI-agent sign-in flow** accepted a dangerous kind of redirect address when an app registered, which could be turned against a signed-in user. That whole layer is gone.
- **Ordering through Instagram** linked an Instagram account to a customer by phone number, with too little proof that the person owned that number. The channel is gone, and its past orders now notify over WhatsApp.

Deleting code is a security fix too, and often the cheapest one.

## Money paths

- **Changing where payouts go** now needs a fresh WhatsApp code, and every change messages the owner and alerts the admins. That's the account an attacker most wants to change.
- **Refunds** can't happen twice, whether from a double tap, two people pressing Refund, or a timeout and a retry: each basket is claimed once, and the payment provider is checked before money moves.
- **Payment confirmations** now check the currency and that the amount covers the order, not just that a payment succeeded.

## An encoded path past the admin gate

On SheDrives, the admin pages sit behind a secret entry link, and then a password and two-step sign-in. The test found that writing one letter of the admin path in its percent-encoded form slipped past the entry-link check, because the router decoded the path but the gate checked it raw. The password and two-step sign-in still stood in the way, but a layer had a gap.

Now any percent-escape in the first part of a path is refused, since no route needs one. Wrong passwords are counted atomically, so five guesses sent at once lock the account like five sent one by one. And production refuses to start if the admin entry settings are missing.

The follow-ups were housekeeping: patched packages, operating-system security updates at every image build, a higher open-file limit, and the payment webhook's signature compared byte by byte, so an odd header gets a clean 401 instead of an error.

## Claude Code lost its shell

Both repositories have a workflow where Claude Code fixes a bug that my monitor, Zentra, found, after I approve the fix. It reads an issue with the diagnosis, commits a fix to a branch, and a pull request waits for me.

Those issues include text from error reports, and outsiders can shape that text, for example with a crafted request that ends up in an exception message. Claude Code was allowed to run the linter and the type checker. That sounds harmless, but a crafted error could steer it into editing a package script and then running it, inside a job holding an API key and write access to the repository.

So it can't run commands at all any more. It edits and commits; the pull request's normal CI runs the checks. The worst a crafted error can now produce is a bad pull request, and a person reviews every one before it merges. Fixes may be a little less polished, since Claude can't run the checks itself.

## What I took from it

Most findings came from two patterns: reading a value and writing it back where an atomic update was needed, and checking something in a different form from the one that's used. Both are easy to search a codebase for, which makes them a good first check before any test.
