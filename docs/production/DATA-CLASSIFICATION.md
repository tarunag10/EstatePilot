# Data classification and handling

**Template and control record — not legal advice.** This is a data classification and handling
template for the EstatePilot demonstration and a firm production deployment. It is not legal advice
and not a certification of compliance. Legal duties are cited from the official sources listed under
"Sources" and were checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator) to assign: information governance or compliance lead |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of data, provider or classification |

## Purpose

To define classification levels, give practical handling rules for each, and make clear which levels
the repository is designed to hold. The single most important rule: **the public demo must hold
synthetic, fictional data only.**

## Scope

- **Demo (in this repository):** fictional fixtures, browser-local edits, exports and screenshots.
- **Target production:** client and matter records, identity and AML records, documents, audit
  events, correspondence and payment references.
- **Out of scope:** the firm's document management policy, email policy and records management
  system; this template should be read with them.

## Classification levels

| Level | Definition | Examples | Repository position |
| --- | --- | --- | --- |
| **Synthetic** | Data created for demonstration that does not describe any real person, estate or trust | Fixtures in `lib/fixtures.ts`; fictional test matters | The only level the public demo may hold |
| **Public** | Information intended for public release, with no personal data | Published guidance, official form titles and URLs, this pack | May be held in the repository |
| **Internal** | Firm information not intended for publication and not containing client personal data | Procedures, templates, training material, internal notes | Not in the demo; production access controlled by role |
| **Confidential** | Client and matter personal data, including special category data where present | Names, addresses, dates of birth and death, family relationships, asset and liability records, valuations, documents, correspondence, identity documents, AML notes | Not permitted in the demo; production requires encryption, role-based access and audit |
| **Restricted** | Material whose disclosure would cause serious harm or breach a specific duty | Identity document images, health or capacity evidence, safeguarding information, criminal offence data, security credentials | Not permitted in the demo; production requires the strictest access control |

Personal data can fall into more than one level. Classify at the highest level that applies, and
treat special category data and criminal offence data (including some screening results) as
Restricted unless the firm decides otherwise.

## Handling rules

| Activity | Synthetic | Public | Internal | Confidential | Restricted |
| --- | --- | --- | --- | --- | --- |
| Store in the public demo | Yes | Yes | No | No | No |
| Store in production | Not applicable | Yes | Yes | Encrypted, role-based access | Encrypted, named access list, audit |
| Send to a connector | Only fictional data, and only where the connector is approved | Yes | As needed | Minimum fields listed in `dataShared`; human approval for any write | Avoid; only where necessary and approved |
| Export from the demo | Yes, with the fictional-data warning | Yes | No | No | No |
| Export from production | Not applicable | Yes | Role-controlled | Encrypted, logged | Encrypted, logged, named recipient |
| Print | Fictional only | Yes | Internal only | Firm policy | Firm policy |
| Screenshot or share in a ticket | Fictional only | Yes | Yes | Redact or avoid; firm policy | Never without approval |
| Include in a model prompt | Fictional fixtures only, via the opt-in CLI adapter | Yes | No | No | No |
| Retain | Cleared at will | Per policy | Per policy | See [RETENTION.md](RETENTION.md) | See [RETENTION.md](RETENTION.md) |

## Rules for the repository

1. Only Synthetic and Public data may be committed to the repository. Never commit real client data,
   real names, real addresses, identity documents, screenshots of real matters or credentials.
2. Fixtures are fictional and marked as such; new tests and examples must use fictional data.
3. Reports, letters and draft wills carry a fictional-data notice. CSV and JSON exports contain
   matter records without that notice and must be checked before sharing. All exports from the demo
   must contain fictional data only. Downloaded files are under the user's control and are not
   managed by the repository.
4. Browser local storage is unencrypted and not tenant-isolated. It must hold fictional data only.
5. The connector registry lists `dataShared` for each service so that a firm can see, before
   enabling a connector, which fields would leave the firm. Environment keys are names only; values
   are secret and never classified as Internal or lower.
6. Logs and error reports must not contain personal data. The demo has no server-side logging; a
   production deployment must redact before logging.

## Controls

- **In the repository:** fictional fixtures only; connector `dataShared` entries; no server-side
  store; CSV export formula protection; no credentials; security headers; this classification.
- **Operator action:** adopt the classification levels in the firm's policy; label and handle
  Confidential and Restricted data accordingly; configure production storage, access control, audit
  and retention to match; train staff; review the classification at the stated date.
- **Out of scope:** the firm's classification of particular documents and any legal advice on
  special category or criminal offence data.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Classification levels and handling rules | Implemented in repo | This document |
| Synthetic data only in the demo and tests | Implemented in repo | `lib/fixtures.ts`, `tests/`, `AGENTS.md` |
| Connector data-sharing register for each service | Implemented in repo | `lib/connectors.ts`, [docs/CONNECTORS.md](../CONNECTORS.md) |
| No credentials or secrets in the repository | Implemented in repo | `.env.example`, `lib/connectors.ts` |
| No server-side store or logs in the demo | Implemented in repo | `docs/ARCHITECTURE.md`, `next.config.ts` |
| Firm policy adopting these levels | Operator action required | Firm to approve |
| Production encryption, role-based access and audit by classification | Operator action required | Not implemented |
| Redaction of logs and error reports | Operator action required | Firm to configure |
| Staff training on classification and the fictional-data rule | Operator action required | Firm to operate |
| Legal advice on special category and criminal offence data | Out of scope | Template only |

## Sources

- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 5 principles, Article 9 special categories, Article 32 security of processing)
- [ICO: A guide to lawful basis](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/)
- [ICO: Data protection impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/)
- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
