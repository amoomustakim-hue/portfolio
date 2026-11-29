---
title: Security week on Cravvingss and SheDrives
date: 2026-11-29
summary: We ran penetration tests on Cravvingss and SheDrives this week, fixed what they found, tightened sign-in, payouts and refunds, and made our AI bug-fixing workflow stricter.
tags: Security, Cravvingss, SheDrives, Claude
---

This week both products I work on went through penetration tests. The testers found a few things, we fixed every one, and both apps are stronger for it. Here's what we tightened along the way.

## Sign-in and codes

- Wrong codes are now counted strictly, and too many wrong tries lock that code for a while and alert the team.
- Sign-in attempts are counted the same way, whether they come one at a time or all at once.
- Admin access on SheDrives got stricter path checks, and production won't start unless its admin settings are in place.

## Payouts and refunds

- Changing where payouts go now needs a fresh WhatsApp code, and the owner and the team are told every time it changes.
- Refunds can only ever happen once per order, however many times someone presses the button.
- Payment confirmations check the currency and the amount before an order is marked paid.

## Less code, fewer places to go wrong

We removed two features that weren't being used much: ordering through Instagram, and an AI-agent sign-in layer. Past orders from those channels now get their updates over WhatsApp. Taking out code people don't use is one of the simplest ways to keep an app safe.

## Housekeeping

- Packages updated to their latest patched versions.
- Server images now pick up operating-system security updates every time they're built.
- Higher limits for open files on the backend.
- The payment webhook's signature check handles unusual input cleanly.

## Claude Code, edit-only

Both repositories have a workflow where Claude Code fixes a bug that my monitor, Zentra, found, once I approve the fix. It reads the diagnosis, commits a fix to a branch, and a pull request waits for me to review.

This week we made it stricter: Claude Code can now only edit and commit. It can't run commands. The pull request's normal checks run the linter, the type checker and the tests, and a person reviews every fix before it merges.
