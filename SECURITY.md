# Security Policy

## Supported versions

Security fixes are made against the latest version of the application on the `main` branch and its current production deployment:

| Version | Supported |
| --- | --- |
| Latest `main` / current production deployment | Yes |
| Older deployments and historical commits | No |

Because ShiftedMind is a static site, visitors may temporarily retain cached files or an installed offline copy. Keeping the browser connected and reopening the app allows it to check for current site files. Older cached copies are not considered supported releases.

## Reporting a vulnerability

Please do not publish suspected vulnerabilities in a public issue, discussion, pull request, or social post.

Instead, contact the repository owner privately through the GitHub profile:

<https://github.com/megseymour79>

Include:
- A concise description of the affected page, feature or file.
- The steps needed to reproduce the issue.
- The potential impact and any relevant screenshots or proof of concept.
- Whether the issue appears to expose personal information, browser-stored data, or account credentials.

Do not include real people's private information, passwords, access tokens or other secrets in a report. If practical, use test data.

The maintainer will review the report and respond when able. Please allow time for investigation before sharing details publicly. There is currently no guaranteed response or remediation timeline.

## Scope and privacy

ShiftedMind is designed as a browser-based static experience. A report involving unexpected network requests, third-party scripts, browser storage, service-worker caching, or disclosure of locally stored information is especially important to investigate.
