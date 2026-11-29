---
title: SheDrives on its own server, and a load test with 3,000 users
date: 2026-11-29
summary: SheDrives moved from Render and Supabase to its own server this week, with automatic deploys and backups. We built a way to bring drivers onto the new system quickly, then load-tested with 3,000 simulated users and made it faster.
tags: SheDrives, DevOps, Performance, WhatsApp
---

SheDrives is a ride-hailing service where every driver is a woman. This week was mostly about the ground it stands on: a new server, bringing drivers onto it, and finding out how much traffic it can take.

## Moving to our own server

Production moved from Render and Supabase to a VPS we run ourselves. The repository now holds everything the server runs, and deploys happen from GitHub:

- After the API checks pass on main, a workflow copies the code to the server over SSH, with the server's host key pinned.
- The server builds the new image, restarts the backend and waits for it to report healthy. If it doesn't, it rolls back to the previous image on its own.
- The workflow then checks the public health endpoint from the internet.

Backups now run four times a day, encrypted, to object storage, and every Sunday a job restores the latest one to prove it works.

## Bringing drivers onto the new system

With the move, drivers needed to be set up on the new system without applying from scratch. Over four pull requests, that became a tool called **Re-add drivers**:

1. Staff paste a list of drivers, one per line. A line can be just a WhatsApp number, since the team had numbers but not always names.
2. Each driver is created in a "needs more information" state, with a message from the team.
3. When she messages the WhatsApp bot, it shows that message with an **Update application** button. She adds her car and documents, and staff verify her as usual.
4. Lines with an invalid number, a repeated number or a number that already has an account are skipped and listed back to staff to fix.

We also made WhatsApp delivery more reliable. When someone hasn't messaged in the last 24 hours, WhatsApp only accepts an approved template, so if a plain message can't be delivered, the approved template is now sent instead, once.

## Load testing with 3,000 users

We pointed 3,000 simulated users at the service from three GitHub runners to see where the limits were. Each finding became an improvement:

- **One process, eight cores.** A single Node process was pinned at about 1.5 cores. The backend now runs as four copies. Background jobs were already safe to run in several copies, because they take database locks.
- **Balancing that suits Nigeria.** Many people share one mobile-network address, so balancing by visitor address would send them all to one copy. It now picks the least busy copy.
- **Compressing on every request.** The proxy spent about 7.5 cores re-compressing the same 100 KB booking script. Files are now compressed once at build: 23 KB with Brotli instead of 103 KB raw.
- **A faster proxy.** Instead of looking up the backend by name on every request, the copies are now listed directly, with a bigger pool of reusable connections.
- **A realistic test.** The test now uses k6 with real user pacing, with pass marks of under 1 second for 95% of requests at normal load and under 2 seconds at double load.

## Watching from outside

A check now runs from GitHub every 5 minutes. If the API fails three times in a row, it opens an issue and sends a WhatsApp alert to staff, straight through Meta, so the alert works even while our server is down. When the API recovers, it closes the issue and says how long the outage lasted.

## Smaller things riders and drivers will notice

- **Choose your driver:** the driver you pick now gets 2 minutes to accept instead of 30 seconds, and the list is one list, nearest first.
- **Riders can be anyone:** drivers are women; riders can be men or women, and the wording across the bot, app and website now says so.
- **A morning nudge:** every day at 8:00, offline drivers get a WhatsApp message to go online.
- **Bookings and payments:** drivers get at least 30 minutes to answer a booking, riders get an hour to pay, and a payment that arrives after a booking has closed is set aside to be refunded.
