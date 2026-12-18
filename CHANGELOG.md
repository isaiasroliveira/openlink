# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.4.0] - 2026-12-18

### Added

- Responsive WebP portrait variants (`eu-480.webp`, `eu-900.webp`, `eu-1440.webp`) with `srcSet` and `sizes` fallback to `eu.png`.
- Static `<meta name="robots" content="noindex" />` injection in generated `dist/404.html`.
- Expanded test coverage for `App` routing, `noindex` cleanup, clipboard failure fallbacks, and toast timer resets.

### Changed

- Redesigned profile layout with width-proportional portrait framing, multi-layer progressive blur, centered single-line identity, primary white CTA pill paired with a circular frosted share button, frosted bio container, and framed light desktop presentation.
- Split stylesheets into `base.css`, `portrait.css`, and `profile.css` with container-unit fallbacks and improved AA contrast.
- Preserved natural accessible names on social link cards using visually hidden new-tab hints.
- Updated desktop and mobile screenshots in `docs/screenshots/`.

## [1.3.3] - 2026-09-07

### Changed

- Replaced the mobile README preview with the supplied `mobile_shot.png` capture.

## [1.3.2] - 2026-09-07

### Added

- Real desktop and mobile interface screenshots in the project README.

## [1.3.1] - 2026-09-07

### Changed

- Organized application code under `src/` with separate pages, components, configuration, types, styles and tests.
- Updated development tooling and documentation for the new paths.
- Preserved existing profile content and sharing behavior.

## [1.3.0] - 2026-09-07

### Added

- Typed React components for the profile, social cards, icons and not-found page.
- TypeScript component tests for optional content, sharing, navigation and error states.
- Vite development server with live updates and production preview.

### Changed

- Replaced imperative DOM rendering and handwritten JavaScript tooling with TSX and TypeScript.
- Moved static assets into `public/assets/`.
- Production builds now bundle React and generate the fallback 404 page.

## [1.2.0] - 2026-09-07

### Added

- Strict TypeScript types for profile configuration, social links and browser interactions.
- Reproducible development dependencies and a dedicated type checking command.

### Changed

- Edit `profile.ts` instead of `profile.js` to customize the profile.
- Build the site before serving it; Vercel now publishes compiled files from `dist/`.
- Existing site checks now validate the compiled output.

## [1.1.1] - 2026-09-07

### Fixed

- Updated the profile header and favicon monogram from IR to IO.
- Removed the owner's name from the default page description.

## [1.1.0] - 2026-09-07

### Added

- Optional profile tag controlled by the central configuration.
- Configuration examples for hidden and custom tags.
- Automated coverage for optional tags and link captions.

### Changed

- Link captions no longer reserve space when omitted.
- Default profile content now reflects the project owner's current identity and social destinations.
- Profile artwork now uses the customized PNG portrait.

## [1.0.0] - 2026-09-07

### Added

- Responsive photographic social link profile.
- Central configuration for identity and social destinations.
- Native sharing with a clipboard fallback.
- Accessible navigation, metadata, favicon and branded error page.
- Dependency free validation with the Node.js test runner.
