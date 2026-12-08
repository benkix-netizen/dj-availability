# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally:

- **DJs** rostered at LKF Bar, mostly on a phone and often on the go. They tell the owner which nights they're free, check when they're on, add their sets to their calendar, and send time reports after a set.
- **The owner (Buttons, Redline Artistry)** builds the roster by hand in Google Sheets. They use the roster page to check it and to export promo cards for socials.

## Product Purpose

This is LKF Bar's DJ site. It has two pages:

- `index.html` is the monthly availability form. A DJ gives their name, email and month, then marks each night Yes, Maybe or No.
- `roster.html` is the published roster:
  - month navigation
  - a "Your name" picker
  - "Add all my sets to Calendar" and per-set calendar invites
  - a "Share this month" section with weekly and whole-month promo card downloads
  - post-set time reports (actual start/end plus an optional note)

Success means DJs submit availability quickly and correctly, and always know when they're on.

## Positioning

The site is built around how LKF actually runs: nights are split into set-time slots, the owner picks DJs by hand, and promo cards come out in Redline's own style. It is part of the Redline Rostering Range hub (`redline-rostering-range`), which links here.

## Operating Context

- Static GitHub Pages site (`benkix-netizen/dj-availability`), written in plain HTML, CSS and JS with no build step.
- The backend is a Google Apps Script web app bound to the LKF Google Sheet. That script is not stored in git.
- The roster is read from the sheet's monthly `Roster - <Month> <Year>` grid tab.
- Availability and time-report submissions are posted to the Apps Script.

## Capabilities and Constraints

- The owner stays in control. There is no auto-picking or auto-swapping, and no automated messages to DJs. The site shows context and leaves decisions to the owner.
- Manual picks in the sheet are never overwritten, and DJs can be typed in by hand.
- No paid services or new subscriptions.

## Brand Commitments

- Venue name: **LKF Bar**, part of Redline Artistry. Its identity colour is green, which the hub card uses.
- Voice: casual, witty and short. Emoji are welcome. Keep it non-technical and write it the way the owner talks to the crew.
- Existing asset: `banner.mp4`.

## Evidence on Hand

- Real roster data and DJ names come live from the sheet.
- There are no testimonials, stats or press, and none should be invented.

## Product Principles

1. **Phone-first, half a minute.** Submitting availability or finding your sets should be quick and easy one-handed.
2. **Show, don't decide.** Surface the roster and context, and leave every pick to the owner.
3. **Never lose a submission.** Make it obvious what was sent and when.
4. **One Redline family.** Keep the venue recognisable while staying consistent with the hub and the sister venues.
