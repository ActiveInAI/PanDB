# PanDB 1.0.0 release documentation audit — 2026-12-07

## Release facts

The 2026-12-07 documentation revision retains the 2026-12-05 application build (`feb37704c68e40a0b1183edfff7c9e0a2471ce46`). The runtime and static frontend are not rebuilt; their bytes and checksums are unchanged. The release manifest is [data/pandb-release.json](data/pandb-release.json).

- Linux x86_64 Web runtime: 132,286,587 bytes (126.16 MiB), glibc, locally verified on Ubuntu; Rust dev profile, debug sections stripped.
- Static frontend: 11,953,050 bytes (11.40 MiB); requires a compatible backend.
- Native desktop installers, standalone CLI/MCP, public Docker/1Panel packages: not published for this release.
- Source compatibility is distinct from published binary availability. Upstream DBX drivers, plugins, npm and distribution channels are not PanDB release assets. Upstream license and attribution are retained.

## Audit scope and controls

- Four root README files and 84 localized MDX files (42 paired pages), including installation, CLI/MCP, Docker, 1Panel, Nix, migration, FAQ, contribution and changelog guidance.
- Documentation homepage, download controls, release metrics, changelog, privacy/sponsor pages, navigation/footer, upstream catalog labels, SEO and AI-readable text.
- Removed inherited package-size marketing, unverified sponsorship/testimonials, upstream release downloads and upstream analytics embed from the release-facing site. No hosted PanDB docs domain is registered in repository metadata; local preview defaults to localhost and actual deployment must explicitly configure `NEXT_PUBLIC_SITE_URL`.
- Next.js docs-only patch 16.4.3 → 16.4.5 resolves the observed security build check; application dependencies are unchanged.

Run `node docs/scripts/verify-release-consistency.mjs`, also part of docs prebuild. Update the release manifest and associated release-facing facts whenever a new product build is published. Local static site verification does not imply a production deployment.

## Security rebuild — 2026-12-07

The security release supersedes the earlier documentation-only revision. Application build commit: f614bccb7b49302de0f427995655b5214f6b04c0. The new runtime (126.53 MiB), frontend (11.41 MiB) and Web Debian installer (126.39 MiB) were generated locally from the remediated source. The release manifest now points to the new assets; native desktop installers remain unavailable.

The manual Web Debian package recipe is scripts/package-pandb-web-deb.py. Its payload was reproduced and compared byte-for-byte; the package declares glibc >= 2.43 and has no system-service installation script.
