---
title: Zentra, a server monitor with Claude on call
date: 2026-11-29
summary: I built Zentra this week, a monitoring service for my own servers. A small agent reports from each server, alerts reach my phone, and Claude can investigate and propose a fix that only runs after I approve it.
tags: Zentra, DevOps, Claude, Monitoring
---

I run two production servers, one for SheDrives and one for Cravvingss. Until this week, the way I found out something was wrong was a message from someone who couldn't book a ride or order food. So I built Zentra: a monitoring service for a small fleet, with Claude on call.

Seven pull requests took it from a landing page to running on a real server.

## A small agent on each server

Each server runs a Go agent that only reads. It has no shell, opens no ports, and accepts no commands.

- **Every 15 seconds:** CPU, memory, disk, load and network.
- **Every minute:** listening ports, systemd services, warning and error lines from the journal, SSH sign-ins and failed logins, and fail2ban blocks.
- **Containers, only if I allow it:** reading Docker means joining the `docker` group, which is as good as root. So it's off unless I turn it on for that server.

Read positions are saved only after Zentra accepts a report. If the network drops, nothing is lost and nothing is counted twice.

## What it does with the data

- **Alerts:** server offline, high CPU, memory or disk, a container down, a failed service, more than a set number of failed SSH logins in an hour, an app failing its health check, a certificate close to expiry.
- **Screens:** a tab per server for containers, services, ports, security and logs, plus fleet-wide Logs and Security pages.
- **App checks:** every minute Zentra calls each app's health URL and records status, response time, uptime and how long its certificate has left.
- **Summaries:** a daily or weekly email of what needs attention, with one-click unsubscribe.

## Claude on call, with a human in the loop

When an alert fires, Claude can investigate with read-only tools: the server's metrics, its logs, its containers. It ends with a diagnosis, and sometimes a proposed fix from a fixed list: restart a service or a container, shrink logs, clean caches, reboot, or block an address.

A proposal is only a request. My phone gets a notification, and nothing happens until I approve. Even then, a separate action runner on the server checks its own allow list before it does anything. Reboots and IP blocks need the owner, two-factor sign-in and the server's name typed out.

On the last day I opened this up to Claude Code on my laptop. Through Zentra's MCP server it can now read the fleet, and, with the right key, propose a fix the same way. It still can't run anything.

## Running it as a guest

I don't have a separate server for Zentra yet, so it runs as a guest on the Cravvingss server. That meant rules: change nothing that already runs there, and stay out of its way.

- **Hard limits:** 1 CPU core and about 1.4 GB of memory for all of Zentra together. At rest it uses about 250 MB.
- **Nothing public of its own:** it listens on the server's loopback address only, behind the server's existing proxy.
- **Nothing built on the server:** GitHub Actions builds the images, and the server only downloads them.

One honest limit: Zentra can't tell me if the server it lives on goes down. So the Cravvingss repo now has a GitHub job that checks Zentra from the outside every 30 minutes.

## What went wrong, and what held

I wrote the setup scripts to stop rather than guess. When something would clash with what's already running, they explain why and change nothing. That paid off on the first install: one image download kept dropping mid-way, the script stopped cleanly, the apps on the server kept running untouched, and a retry later finished the job.

The other lesson came from the proxy. The server's Caddy has its admin interface switched off, so a live config reload can't work. The config change sat on disk without taking effect until a validated restart, which took a few seconds of downtime. That's now written down next to the config.

## Next

Zentra moves to its own server when I have one, and the next feature is backup checks: an alert when a scheduled backup fails or stops running.
