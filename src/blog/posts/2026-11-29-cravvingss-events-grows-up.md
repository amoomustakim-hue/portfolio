---
title: Cravvingss Events grows up
date: 2026-11-29
summary: A week after launching Cravvingss Events, organisers now apply and are reviewed, stalls can refund an order they can't serve, events close themselves with a sales report, helpers get their own logins, and dashboards work on a laptop.
tags: Cravvingss, Product, Payments, WhatsApp
---

Last week Cravvingss Events went from a landing page to people ordering and collecting food at events. This week was about everything that happens around a real event: who gets to run one, what happens when a stall runs out, and what an organiser sees when it's over.

## Stalls that only sell at events

Someone opening an event's vendor link who has no kitchen on Cravvingss now sees an invitation and joins with just a stall name and their name. Their dashboard has five tabs: Events, Menu, Wallet, Overview and Profile. Selling every day is an option in their profile, not a question up front.

These event-only stalls stay out of everyday ordering without a single new filter: every customer-facing search already requires an approved kitchen, and event stalls stay pending until they ask to sell every day.

## Organisers apply first

Until now, anyone with a WhatsApp number became an organiser on the spot. A penetration test flagged that, so organisers now apply and are reviewed before they can sell.

- **The application** is a five-step form: profile, online presence, first event, payouts, and an ID photo. Their bank account is checked with the bank when they apply.
- **The review** comes with a background check: whether the phone is verified, whether the bank name matches the legal name, whether the same account is used by another kitchen, rider or organiser, and the account's age and order history.
- **Approving** creates their payout account, records it in the audit log and tells them on WhatsApp. A rejection gives a reason, and they can apply again.

Getting the verification code to arrive was its own story. Login codes are sent as paid WhatsApp templates, and Meta had restricted payments on the account, so codes were accepted and then silently failed. The fix uses WhatsApp's own rule: for 24 hours after someone messages you, replies are free. So inside that window, the code is now sent as a plain message.

## Refunds when a stall runs out

A stall, or the event's organiser, can now refund an order before it's handed over. One basket can hold orders from several stalls under one payment, so each refund is a partial refund of that one charge. The service charge is refunded only with the last live order in the basket.

Money is where double-taps hurt. Two people pressing Refund at once can't both send money, a timeout followed by a retry can't refund twice, and refunded orders no longer count as sales.

## Events that close themselves

A background job now moves an event past its end time to Ended and sends the organiser a WhatsApp summary with a link to the full report: orders collected and not collected, food sales, service charge, everyone's share, stall fees and refunds, per stall and per order, with a CSV download.

## Helpers at the counter

For in-house catering events, where the organiser is the only stall, the organiser isn't the only phone at the counter any more. They can add up to 30 helpers by WhatsApp number. Helpers sign in with a code, see the same queue cards as the stall, mark orders ready and scan QR codes to hand food over. They can't see money or menus, and they can't refund.

## A laptop layout

Vendors and organisers got a desktop layout: a top bar, figure cards compared with last month, a six-month sales chart and an order-completion gauge. On a phone the bottom tab bar stays.

Folding the wallet into that overview turned out to be a mistake: kitchens lost their Wallet tab, and stalls had to scroll past sales charts to find their money. The wallet went back to its own tab the next day.

## The bug of the week

On a phone, the "Scan to hand over" camera didn't cover the screen, and the tab bar sat right over the aiming square. The cause was an entrance animation: it leaves a transform on the tab, and a transformed parent makes a "fixed" element fixed to that parent instead of the screen. The scanner now renders at the top of the page, above everything else.
