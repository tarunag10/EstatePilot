# Retention and deletion schedule

**Template and control record — not legal advice.** This document does not set retention periods. It
records the drivers a firm must consider and leaves every period to be confirmed against the firm's
own policy and the applicable source. It is not legal advice and not a certification of compliance.
Legal duties are cited from the official sources listed under "Sources" and were checked on
1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator) to assign, normally the records or compliance partner |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of firm policy, law or provider |

## Purpose

To provide a template for a retention and deletion schedule covering records held in a private client
practice and, if deployed, in EstatePilot. It identifies **what drives** retention for each record
category so that a firm can set, approve and evidence its own periods.

## Scope

- **Demo (in this repository):** no server-side records. Fictional matter data lives only in this
  browser's local storage; **Reset synthetic data** clears the saved copy, and clearing browser data
  removes it. Backup exports are files the user chooses to download. Nothing is retained by the
  repository owner.
- **Target production:** client and matter records, identity and AML records, documents, audit
  events, correspondence and payment references held by the firm.
- **Out of scope:** periods set by the firm's own policy, by a court order, by a client agreement or
  by any regulation not cited here. The firm must identify all applicable drivers.

## Important note on periods

**No numeric retention period is stated in this document.** Retention periods depend on the type of
record, the client, the matter and the firm's regulatory position, and they change. For every row
below:

1. Confirm the period against the firm's written retention policy.
2. Check the driver against the current source, including any amendment or commencement.
3. Record the period, the start point (for example closure of the matter) and the approver.
4. Where the firm cannot identify a source for a period, do not adopt a number: record the question
   for the compliance partner or seek legal advice.

## Retention drivers

| Driver | What it does | Source |
| --- | --- | --- |
| Limitation Act 1980 | Limitation periods for claims vary by cause of action. A firm commonly considers whether a matter file should be kept for a period that covers the limitation period applicable to the work, but the applicable period and start date must be confirmed against the Act and the firm's policy | [Limitation Act 1980](https://www.legislation.gov.uk/ukpga/1980/58/contents) |
| SRA Accounts Rules 2019 | Set requirements for firms that receive or deal with client money, including systems and controls and accounting records. Whether and for how long accounting records must be kept is a matter for the rules and the firm's policy | [SRA Accounts Rules 2019](https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/) |
| SRA Standards and Regulations | Set the wider conduct requirements, including record-keeping and cooperation duties; the firm's retention policy should be consistent with them | [SRA Standards and Regulations](https://www.sra.org.uk/solicitors/standards-regulations/) |
| Money Laundering Regulations 2017 | Require customer due diligence and record-keeping. Confirm the current retention period, its start point and what records it covers against the regulations and SRA guidance | [MLR 2017](https://www.legislation.gov.uk/uksi/2017/692/contents), [SRA: Your AML obligations](https://www.sra.org.uk/solicitors/resources/money-laundering/guidance-support/) |
| UK GDPR storage limitation | Personal data must not be kept in an identifiable form for longer than is necessary for the purpose; the firm must be able to justify its periods | [UK GDPR Article 5](https://www.legislation.gov.uk/eur/2016/679/contents), [ICO: A guide to lawful basis](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/) |
| Legal hold, dispute or investigation | A hold overrides routine deletion until released by the firm; confirm with the compliance partner | Firm procedure |

## Template schedule

The "Period" column is deliberately left for the firm. Do not enter a number without recording the
source and approver.

| Record category | Examples | Driver to confirm | Period (confirm against firm policy) | Disposal method | Owner |
| --- | --- | --- | --- | --- | --- |
| Matter file and correspondence | Instructions, attendance notes, letters, emails, review notes | Firm policy; Limitation Act 1980; SRA Standards and Regulations | Confirm against firm policy | Secure deletion or return to client per firm policy |  |
| Wills and deeds held for safekeeping | Original wills, deeds, trust instruments | Firm policy; client instructions; Limitation Act 1980 | Confirm against firm policy | Return to client or secure destruction per firm policy |  |
| Identity and AML records | Certified identification, proof of address, beneficial ownership, source of funds notes | MLR 2017; SRA AML guidance; firm policy | Confirm against firm policy | Secure deletion |  |
| PEP and sanctions screening results | Screening records, match decisions and rationale | MLR 2017; firm policy | Confirm against firm policy | Secure deletion |  |
| Client money and accounting records | Client account statements, reconciliations, ledgers, bills | SRA Accounts Rules 2019; firm policy | Confirm against firm policy | Secure deletion |  |
| Tax and estate accounts records | IHT schedules, estate accounts, ledger exports, tax references | Firm policy; HMRC record-keeping requirements as applicable; Limitation Act 1980 | Confirm against firm policy | Secure deletion |  |
| Audit and approval records | Reviewer decisions, approval reasons, change history, audit exports | Firm policy; SRA Standards and Regulations; accountability under UK GDPR | Confirm against firm policy | Secure deletion of the retained export |  |
| Complaints and claims records | Complaints file, insurer correspondence, legal advice | Firm policy; insurer requirements; Limitation Act 1980 | Confirm against firm policy | Secure deletion |  |
| Demonstration data | Fictional fixtures and browser-local edits | Not client data; cleared at will | Not applicable | Reset synthetic data or clear browser data | Repository user |

## Deletion controls

- **Demo:** Reset synthetic data clears the browser-local copy; clearing site data also removes it.
  The repository owner holds no copy. Downloaded exports (HTML, Word, CSV, JSON, print output) are
  files under the user's control and must contain fictional data only.
- **Production (operator action required):** deletion must cover the primary store, object storage
  versions, search indexes, caches, audit exports where permitted and backups within the firm's
  backup rotation; the firm should record evidence of deletion and be able to suspend it for a legal
  hold. A connector write that deletes documents (`s3-document-storage`) is blocked by
  `validateConnectorUse` unless a human approval is recorded.
- **Out of scope:** automated retention enforcement, deletion certificates and legal hold
  administration are not implemented.

## Controls summary

- **In the repository:** retention is not automated; the connector registry records which services
  could hold client data; the demo stores nothing outside the browser; this template records the
  drivers without inventing periods.
- **Operator action required:** approve the schedule, set periods with sources, assign owners,
  implement deletion across stores and backups, train staff and review at the stated date.
- **Out of scope:** legal advice on limitation periods or regulatory record-keeping.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| No invented retention periods in the repository | Implemented in repo | This document; every period cell refers to firm policy |
| Demo data cleared by reset or browser data deletion | Implemented in repo | README; `app/page.tsx` reset control |
| Connector registry showing which services could hold data | Implemented in repo | `lib/connectors.ts`, [docs/CONNECTORS.md](../CONNECTORS.md) |
| Approved retention schedule with periods, start points and sources | Operator action required | Complete the template schedule |
| Deletion procedure covering object storage versions, backups and audit exports | Operator action required | Firm procedure |
| Legal hold procedure | Operator action required | Firm procedure |
| Automated retention enforcement | Out of scope | Not implemented |

## Sources

- [Limitation Act 1980](https://www.legislation.gov.uk/ukpga/1980/58/contents)
- [SRA: Accounts Rules 2019](https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/)
- [SRA: Standards and Regulations](https://www.sra.org.uk/solicitors/standards-regulations/)
- [Money Laundering, Terrorist Financing and Transfer of Funds (Information on the Payer) Regulations 2017](https://www.legislation.gov.uk/uksi/2017/692/contents)
- [SRA: Your AML obligations](https://www.sra.org.uk/solicitors/resources/money-laundering/guidance-support/)
- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 5 principles)
- [ICO: A guide to lawful basis](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
