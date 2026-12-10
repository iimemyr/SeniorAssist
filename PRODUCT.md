# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Senior citizens (60+)**, often with a family member helping, who want to know about services, what to bring, and how their request is going.
- **Office staff (administrators)** who review requests and keep services and announcements up to date. They work in a separate admin area.

## Product Purpose

One place to read about services for senior citizens, send a request for help to the office, and follow it until there is a decision. Success: a senior can find what to bring and send a request without confusion.

## Positioning

Service information and request tracking together, so a person can go from "what is this?" to "my request is in review" in the same place.

## Operating Context

- The office referred to in the content is the local Office for Senior Citizens Affairs (OSCA) or social welfare office.
- A request moves: pending, in review, approved, completed (or declined). Each has a short reference number.
- Which devices seniors use most is not confirmed; screens are designed for a small phone first.

## Capabilities and Constraints

- Existing features: services (name, category, description, what it offers, what to bring, office), saved services, guided request form, request tracker, announcements, accounts with user and admin roles, password reset, text size and high contrast.
- Built with Next.js 16 and Supabase. The redesign changes the look and layout, not the database.
- Student project (IT415). Use test data until privacy and access procedures are reviewed.
- Not yet decided: Filipino or Bisaya language option.

## Brand Commitments

- Name: SeniorAssist.
- Colors: deep pine green and marigold (user chose to keep them, 8 December 2026).
- Voice: plain, friendly, short sentences.
- Visual direction: on 8 December 2026 the user tried a "clean modern app" redesign and went back to the earlier design. Do not reapply it unless the user asks.

## Evidence on Hand

- Six services exist in the database; none has "what it offers" or "what to bring" filled in yet.
- Two announcements exist.
- No photographs. No office phone number, address or hours yet.
- National benefits (RA 9994, RA 11916, RA 11982, RA 10645) and the NCSC central contact are on the Benefits page, from official texts checked 10 December 2026 (`src/lib/benefits.ts`). Local OSCA details are still unknown.
- No testimonials or statistics. Never invent any of these.

## Product Principles

1. One clear next step on every screen.
2. Readable and predictable come before clever.
3. Never invent office facts, requirements or contact details.
4. A person to talk to is always easy to find.
5. Staff tools stay separate from what seniors see.

## Accessibility & Inclusion

- Older eyes and hands: text contrast of at least 7:1, targets of at least 48px, labeled navigation, no meaning by color alone.
- Text size and high contrast are on a Settings page, linked from the header (user's choice, 10 December 2026).
- Works with a keyboard, respects reduced motion, and fits a 360px screen at the largest text size.
