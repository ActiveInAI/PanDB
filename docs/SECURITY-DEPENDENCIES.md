# Dependency remediation — 2026-12-07

This source revision addresses the open GitHub dependency alerts observed on 2026-12-07. The original 23-alert report was historical; the live API returned 16 open alerts at the start of this remediation.

| Dependency group | Prior version | Remediated version |
|---|---|---|
| Vue I18n and associated Intlify packages | 11.4.16 | 11.4.22 |
| fast-xml-parser | 5.11.2 | 5.12.1 |
| cookie (workspace and DuckDB lockfiles) | 0.18.2 | 0.18.3 |
| rsa (workspace and DuckDB lockfiles) | 0.10.0-rc.18 | 0.10.0 |
| russh (necessary to resolve RSA stable) | 0.65.1 | 0.66.1 |
| ws (additional local audit finding in test dependency) | 8.22.0 | 8.23.1 |

The previous 0.65.1 `russh` pinned RSA to a vulnerable prerelease; the updated compatible dependency chain resolves stable RSA. Existing lockfiles were updated without broad dependency upgrades or ignoring advisories. Root npm audit returned zero known advisories. Dependency versions are not a substitute for a comprehensive security audit.

The existing GitHub runtime and frontend attachments released on 2026-12-05 and reissued with documentation on 2026-12-07 predate this source remediation. They are not patched application builds. Rebuild from the remediated source before relying on these fixes in an installed binary.
