# Optional LEAP document hand-off

An independent, offline adapter for all five fictional EstatePilot workflows. It is not a
LEAP API, Marketplace app, partnership, certification or native matter-data importer.

## Use

1. Open a fictional matter and choose **Add to LEAP** in the matter toolbar.
2. Optionally enter a fictional LEAP training-matter reference. Check the selected revision,
   recorded approval state, blockers and files. Confirm that this is fictional draft material.
3. Download the ZIP. Extract it; the `documents/` folder contains a hand-off note, real
   editable Word cover sheet and module-specific draft report, plus an illustrative draft
   will for Wills. `START HERE.txt` has the manual steps and `manifest.json` lists the
   snapshot, approval state, reference and SHA-256 checksums of the included files.
4. In an authorised LEAP Desktop training environment, open the target matter, go to
   Details & Correspondence, right-click the correspondence list, choose Import > Import
   Document, select the files from `documents/`, and complete the import in LEAP.
5. Check the target and revision before reimporting to avoid duplicates.

The optional `data/` folder contains EstatePilot JSON and CSV registers for portability or
review. They are not mapped to any undocumented LEAP data-import schema. Only the
documents should be imported into correspondence. Evidence originals are not included;
the reports contain register entries and fictional excerpts. A blocker does not prevent
exporting a *draft* review pack, but does prevent matter approval. The hand-off does not
change or approve the matter and never sets an uploaded status.

## Research

Verified against LEAP's public [Importing a Document/Folder into a Matter](https://community.leap.co.uk/s/article/Importing-an-external-document-into-a-matter)
guidance on 1 January 2027. LEAP describes importing files into the correspondence list.
Its [Enterprise integrations page](https://www.leaplegalsoftware.com/uk/leap-enterprise/integrations-and-extensibility/)
describes a managed open API. [Marketplace guidance](https://leap.my.site.com/ukleaphelpcentre/s/article/LEAP-App-Marketplace-UK)
describes public and connector apps. Access, authorisation, product availability, endpoint
schemas and acceptance of a live integration have not been verified. The manual export contains no API URL, token,
credential or speculative field mapping. An optional independent simulation and gated
read-only connection probe are documented in [API sandbox](LEAP-API-SANDBOX.md). Direct creation of matters,
contacts, transactions and documents would require an authorised sandbox, actual API
documentation and an approved server-side adapter with permission and approval controls.
The exported package is locally generated, not transmitted. The manual import has not
been tested against a real LEAP tenant.

## Disable/remove

Set `NEXT_PUBLIC_ESTATEPILOT_LEAP_EXPORT=off` at build time and redeploy to hide the
button. The default is enabled. This public setting has no secrets. To remove the feature,
delete the `LeapAdapter` import and guarded component in `app/page.tsx`, then remove
`app/leap-adapter.tsx`, `lib/leap-export.ts`, the hand-off CSS, tests and this document. Remove the independent simulator and probe
files listed in [API sandbox](LEAP-API-SANDBOX.md) as well.
The generic Documents exports, connector registry, workflows, matter storage and review
logic are independent. The optional direct `fflate` dependency can then be removed (docx
still uses it transitively).
