# Sprint Zero — Scope

## Reference

- **Company URL:** https://www.tennr.com
- **Repo URL:** not provided

## Build configuration

- **Project type:** web-app
- **Stack profile:** node-react
- **Data layer:** local

A React + Vite UI talking to an Express API, with data and auth stored locally in SQLite (no external account needed).

## Build level

**MVP**

Real sign-up and login, real stored data, and one core loop that works end-to-end. No polish beyond that.

## Core loop

A referral document comes in, its patient and insurance details are extracted, missing information is flagged, and a coordinator reviews it and marks it ready to schedule.

## Excludes

None specified.

## Assumptions made during scoping

- [ASSUMED] Build level is MVP. The user accepted the default.
- [ASSUMED] Project type is web-app, stack profile is node-react, data layer is local. The user accepted the defaults.
- [ASSUMED] The core loop was proposed by Sprint Zero from general knowledge of Tennr, before reading the site, and the user accepted it by replying "defaults".
- [ASSUMED] All patient, provider, and insurance data is made up. This build is a demo and must not hold real patient information.
