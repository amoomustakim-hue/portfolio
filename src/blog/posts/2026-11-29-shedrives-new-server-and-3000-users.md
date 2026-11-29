---
title: SheDrives on its own server, and a load test with 3,000 users
date: 2026-11-29
summary: SheDrives moved from Render and Supabase to its own server this week. We brought drivers back after losing the old database, then load-tested with 3,000 simulated users and fixed what broke.
tags: SheDrives, DevOps, Performance, WhatsApp
---

SheDrives is a ride-hailing service where every driver is a woman. This week was mostly about the ground it stands on: a new server, a hard day with the database, and finding out how much traffic it can take.

## Moving to our own server

Production moved from Render and Supabase to a VPS we run ourselves. The repository now holds everything the server runs, and deploys happen from GitHub:

- After the API checks pass on main, a workflow copies the code to the server over SSH, with the server's host key pinned.
- The server builds the new image, restarts the backend and waits for it to report healthy. If it doesn't, it rolls back to the previous image on its own.
- The workflow then checks the public health endpoint from the internet.

Backups now run four times a day, encrypted, to object storage, and every Sunday a job restores the latest one to prove it works. The old nightly backup job was removed: it had never had its secrets and had failed every night.

## Bringing drivers back

The old database was lost during the move, so approved drivers would have had to apply all over again. Over four pull requests, the fix became a tool called **Re-add drivers**:

1. Staff paste a list of drivers, one per line. A line can be just a WhatsApp number, since the team had numbers but not always names.
2. Each driver is created in a "needs more information" state, with a message from the team.
3. When she messages the WhatsApp bot, it shows that message with an **Update application** button. She adds her car and documents, and staff verify her as usual.
4. Lines with an invalid number, a repeated number or a number that already has an account are skipped and listed back to staff to fix.

Messaging those drivers exposed a quiet bug. WhatsApp accepts a plain message to someone who hasn't written in 24 hours, then reports a failure a moment later. Our fallback to an approved template only reacted to an immediate refusal, so in production it never ran: 7 of 8 messages to re-added drivers were lost. Now a late failure sends the template, once.

## Load testing with 3,000 users

We pointed 3,000 simulated users at the service from three GitHub runners, and it topped out around 750 requests a second. Each finding became a pull request:

- **One process, eight cores.** A single Node process was pinned at about 1.5 cores. The backend now runs as four copies. Background jobs were already safe to run in several copies, because they take database locks.
- **Balancing by address was wrong for Nigeria.** Many people share one mobile-network address, so balancing by visitor address would send them all to one copy. It now picks the least busy copy.
- **Compressing on every request.** The proxy spent about 7.5 cores re-compressing the same 100 KB booking script. Files are now compressed once at build: 23 KB with Brotli instead of 103 KB raw.
- **Proxy limits.** Looking up the backend by name on every request failed under load, so the copies are now listed directly, with a bigger pool of reusable connections.
- **A fairer test.** The first tool sent requests in bursts, which inflated the numbers: a profile showed the server about 85% idle at 500 requests a second. The test now uses k6 with real user pacing, with pass marks of under 1 second for 95% of requests at normal load.

## Watching from outside

A check now runs from GitHub every 5 minutes. If the API fails three times in a row, it opens an issue and sends a WhatsApp alert to staff, straight through Meta, so the alert works even while our server is down. When the API recovers, it closes the issue and says how long the outage lasted.

## Smaller things riders and drivers will notice

- **Choose your driver:** the driver you pick now gets 2 minutes to accept instead of 30 seconds, and the list is one list, nearest first.
- **Riders can be anyone:** drivers are women; riders can be men or women, and the wording across the bot, app and website now says so.
- **A morning nudge:** every day at 8:00, offline drivers get a WhatsApp message to go online.
- **Bookings and payments:** a booking released for non-payment can no longer be paid and left in limbo. A late payment is held and refunded instead.
