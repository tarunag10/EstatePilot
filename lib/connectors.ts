/**
 * Connector registry — contract only, no live calls.
 *
 * Every entry records what an official service is, how a firm would authenticate to it, which
 * environment variable NAMES an operator would set, and what data would be shared if the
 * connector were implemented. No entry is integrated in this build: the static demonstration
 * performs no network requests and reads no credentials.
 *
 * `checkedOn` is 2027-01-01 only where the official page was fetched on that date during the
 * build. The registry is documentation, not legal advice, and it does not certify that a service
 * accepts automated access. Several of the listed services are interactive portals with no
 * published API; their entries describe an intended contract, not an existing integration.
 */
import type { Module } from "./domain.ts";

export type ConnectorCategory =
  | "filing"
  | "tax"
  | "registry"
  | "identity"
  | "screening"
  | "payment"
  | "storage"
  | "signature"
  | "data";

export type Connector = {
  id: string;
  name: string;
  provider: string;
  category: ConnectorCategory;
  url: string;
  description: string;
  direction: "read" | "write" | "read-write";
  auth: string;
  envKeys: string[]; // env var names an operator would set to configure it (never values)
  capabilities: string[];
  dataShared: string[];
  appliesTo: Module[] | ["All"];
  status: "available" | "planned" | "not-integrated";
  requiresApproval: boolean; // true for any write/submit/sign/pay capability
  checkedOn: string;
};

const CHECKED_ON = "2027-01-01";

export const CONNECTORS: Connector[] = [
  {
    id: "hmcts-myhmcts-probate",
    name: "MyHMCTS probate application",
    provider: "HM Courts & Tribunals Service",
    category: "filing",
    url: "https://www.gov.uk/government/publications/myhmcts-how-to-apply-for-probate-online/apply-for-probate-with-myhmcts",
    description:
      "HMCTS online probate service used by practitioners to start and manage an application for a grant of representation. The GOV.UK page describes how to apply for probate with MyHMCTS; it does not describe a public submission API.",
    direction: "read-write",
    auth: "MyHMCTS organisation account with a delegated user. Sign-in is interactive and no public API credentials are documented on the GOV.UK page.",
    envKeys: ["MYHMCTS_ORGANISATION_ID", "MYHMCTS_SERVICE_URL"],
    capabilities: [
      "read application status and case messages",
      "submit probate application and supporting answers (write)",
    ],
    dataShared: [
      "deceased name, date of death and last address",
      "executor and applicant details",
      "will and estate summary answers entered in the application",
      "supporting documents uploaded with the application",
    ],
    appliesTo: ["Probate"],
    status: "not-integrated",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "hmcts-form-finder",
    name: "HMCTS court and tribunal forms (form finder)",
    provider: "HM Courts & Tribunals Service",
    category: "filing",
    url: "https://www.gov.uk/government/collections/court-and-tribunal-forms",
    description:
      "Official GOV.UK collection used to find court and tribunal forms by title, form reference or category, including probate forms. HMCTS moved the forms search to GOV.UK; this registry points at the GOV.UK collection rather than the legacy form finder site.",
    direction: "read",
    auth: "None — public GOV.UK pages; no credentials required.",
    envKeys: [],
    capabilities: ["read form titles, form references and official download links"],
    dataShared: ["search terms only (form title or reference); no client data would be sent"],
    appliesTo: ["All"],
    status: "not-integrated",
    requiresApproval: false,
    checkedOn: CHECKED_ON,
  },
  {
    id: "hmrc-iht-online",
    name: "HMRC Inheritance Tax online (IHT400 digital service)",
    provider: "HM Revenue & Customs",
    category: "tax",
    url: "https://www.gov.uk/guidance/work-out-what-part-of-your-estate-pays-inheritance-tax",
    description:
      "HMRC's online service and guidance for working out and reporting the value of an estate for Inheritance Tax, including full IHT400 reporting. The GOV.UK page explains how to report the value of the estate to HMRC.",
    direction: "read-write",
    auth: "HMRC online account or Government Gateway sign-in. No public API is described on the GOV.UK guidance.",
    envKeys: ["HMRC_IHT_SERVICE_URL"],
    capabilities: [
      "read reporting status and HMRC references",
      "submit the IHT400 account and supplementary schedules (write)",
    ],
    dataShared: [
      "deceased and personal representative details",
      "asset, liability and valuation figures",
      "relief and exemption claims",
      "supporting valuations and schedules",
    ],
    appliesTo: ["Probate", "Trusts"],
    status: "not-integrated",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "hmrc-trust-registration-service",
    name: "HMRC Trust Registration Service",
    provider: "HM Revenue & Customs",
    category: "registry",
    url: "https://www.gov.uk/guidance/register-a-trust",
    description:
      "HMRC service for registering a trust and keeping its details up to date. The GOV.UK guidance explains how to register a trust on the Trust Registration Service and when registration is needed.",
    direction: "read-write",
    auth: "HMRC online account or Government Gateway sign-in as trustee or agent. No public API is described on the GOV.UK guidance.",
    envKeys: ["HMRC_TRS_SERVICE_URL"],
    capabilities: [
      "read registration status and trust reference",
      "submit a trust registration and later updates (write)",
    ],
    dataShared: [
      "trust name and type",
      "trustee, settlor and beneficiary details",
      "trust assets and date of creation",
    ],
    appliesTo: ["Trusts"],
    status: "not-integrated",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "opg-lpa-online",
    name: "OPG make and register a lasting power of attorney (online)",
    provider: "Office of the Public Guardian",
    category: "filing",
    url: "https://www.gov.uk/power-of-attorney/make-lasting-power",
    description:
      "Official GOV.UK route for making and registering a lasting power of attorney online or on paper. The page explains that an LPA can be made online or using paper forms and must be registered before attorneys can act.",
    direction: "read-write",
    auth: "OPG online account sign-in. No public API is described on the GOV.UK page.",
    envKeys: ["OPG_LPA_SERVICE_URL"],
    capabilities: [
      "read application and registration progress",
      "submit the LPA application and apply to register it (write)",
    ],
    dataShared: [
      "donor, attorney and certificate provider details",
      "LPA type, preferences and instructions",
      "signing and witness dates",
      "payment reference for the registration fee",
    ],
    appliesTo: ["LPA"],
    status: "not-integrated",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "govuk-pay",
    name: "GOV.UK Pay",
    provider: "Government Digital Service",
    category: "payment",
    url: "https://www.payments.service.gov.uk/",
    description:
      "Payment platform used by public services to take card payments, including fees for probate and LPA applications. The GOV.UK Pay site states that it holds contracts with payment providers and provides a PCI DSS compliant platform.",
    direction: "read-write",
    auth: "GOV.UK Pay API key (bearer token) issued per service in the GOV.UK Pay admin tool, together with the service identifier.",
    envKeys: ["GOVUK_PAY_API_KEY", "GOVUK_PAY_SERVICE_ID", "GOVUK_PAY_BASE_URL"],
    capabilities: [
      "create a payment (write)",
      "read payment status",
      "refund a payment (write)",
    ],
    dataShared: [
      "amount in pence",
      "fee description and reference",
      "return URL",
      "payer email address if supplied",
      "card details are entered on GOV.UK Pay pages and are not seen by EstatePilot",
    ],
    appliesTo: ["Probate", "LPA"],
    status: "planned",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "companies-house-api",
    name: "Companies House API",
    provider: "Companies House",
    category: "registry",
    url: "https://developer.company-information.service.gov.uk/",
    description:
      "Public REST API for company information held by Companies House, including company profiles and officer records. The developer hub states that the API lets you retrieve information about limited companies.",
    direction: "read",
    auth: "HTTP basic authentication using a Companies House API key as the username with an empty password.",
    envKeys: ["COMPANIES_HOUSE_API_KEY"],
    capabilities: ["read company profiles", "read officer and filing history"],
    dataShared: ["company number or company name search terms"],
    appliesTo: ["Probate", "Accounts", "Trusts"],
    status: "not-integrated",
    requiresApproval: false,
    checkedOn: CHECKED_ON,
  },
  {
    id: "hm-land-registry-business-gateway",
    name: "HM Land Registry Business Gateway",
    provider: "HM Land Registry",
    category: "registry",
    url: "https://www.gov.uk/guidance/hm-land-registry-business-gateway",
    description:
      "Direct integration with HM Land Registry systems for property searches and applications. The GOV.UK guidance describes Business Gateway as a way to integrate data directly with HM Land Registry systems using a single system.",
    direction: "read-write",
    auth: "Business Gateway account with a client certificate, network allow-listing and an allocated business unit identifier.",
    envKeys: [
      "HMLR_BG_CLIENT_CERT_PATH",
      "HMLR_BG_CLIENT_KEY_PATH",
      "HMLR_BG_BUSINESS_UNIT_ID",
      "HMLR_BG_ENDPOINT",
    ],
    capabilities: [
      "read title register and search results",
      "submit applications and discharges (write)",
    ],
    dataShared: [
      "title number",
      "property address and description",
      "applicant and conveyancer details",
      "application and fee details",
    ],
    appliesTo: ["Probate", "LPA"],
    status: "not-integrated",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "govuk-bank-holidays",
    name: "GOV.UK bank holidays API",
    provider: "Government Digital Service",
    category: "data",
    url: "https://www.gov.uk/bank-holidays.json",
    description:
      "Public JSON feed of bank holidays for England and Wales, Scotland and Northern Ireland. Used to check working days for deadline calculations; the static demo ships a captured copy of the England and Wales list instead of calling the feed.",
    direction: "read",
    auth: "None — public JSON endpoint; no credentials required.",
    envKeys: [],
    capabilities: ["read bank holiday dates by division"],
    dataShared: ["no client data; a request would contain no personal information"],
    appliesTo: ["All"],
    status: "not-integrated",
    requiresApproval: false,
    checkedOn: CHECKED_ON,
  },
  {
    id: "uk-sanctions-list",
    name: "UK Sanctions List (successor to the OFSI consolidated list)",
    provider: "Foreign, Commonwealth & Development Office; Office of Financial Sanctions Implementation",
    category: "screening",
    url: "https://www.gov.uk/government/publications/the-uk-sanctions-list",
    description:
      "The UK Sanctions List records people, entities and ships designated or specified under regulations made under the Sanctions and Anti-Money Laundering Act 2018. The OFSI consolidated list of asset freeze targets has closed; from 28 January 2026 the UK Sanctions List is the only source for all UK sanctions designations, so screening must use it.",
    direction: "read",
    auth: "None — public list publication and search service; no credentials required.",
    envKeys: ["UK_SANCTIONS_LIST_URL"],
    capabilities: ["read designated names and identifiers for screening"],
    dataShared: ["name, date of birth and other identifiers of the person or entity being screened"],
    appliesTo: ["All"],
    status: "not-integrated",
    requiresApproval: false,
    checkedOn: CHECKED_ON,
  },
  {
    id: "hmrc-aml-supervision-register",
    name: "HMRC money laundering supervision register",
    provider: "HM Revenue & Customs",
    category: "screening",
    url: "https://www.gov.uk/guidance/money-laundering-regulations-supervised-business-register",
    description:
      "GOV.UK guidance and the supervised business register used to check whether a business is registered with HMRC for money laundering supervision, and to report a business that is not.",
    direction: "read",
    auth: "None — public register; no credentials required.",
    envKeys: [],
    capabilities: ["read supervised business registration entries"],
    dataShared: ["business name or registration number being checked"],
    appliesTo: ["All"],
    status: "not-integrated",
    requiresApproval: false,
    checkedOn: CHECKED_ON,
  },
  {
    id: "govuk-one-login",
    name: "GOV.UK One Login (identity verification)",
    provider: "Government Digital Service",
    category: "identity",
    url: "https://www.gov.uk/using-your-gov-uk-one-login",
    description:
      "GOV.UK One Login is the government's sign-in and identity checking service. The GOV.UK guide explains which government services can be used with One Login and that it will replace other GOV.UK sign-in methods over time. A private firm would more usually rely on a certified identity provider or its own supervised verification.",
    direction: "read",
    auth: "OpenID Connect relying-party registration with the One Login service; client credentials are issued to the registered service.",
    envKeys: [
      "GOVUK_ONE_LOGIN_CLIENT_ID",
      "GOVUK_ONE_LOGIN_CLIENT_SECRET",
      "GOVUK_ONE_LOGIN_ISSUER_URL",
    ],
    capabilities: ["read verified identity claims for a consenting user"],
    dataShared: [
      "authentication request and callback",
      "identity claims the user consents to share, for example name and date of birth",
    ],
    appliesTo: ["All"],
    status: "planned",
    requiresApproval: false,
    checkedOn: CHECKED_ON,
  },
  {
    id: "esignature-adapter",
    name: "E-signature adapter (provider contract)",
    provider: "Provider-neutral adapter (no provider selected)",
    category: "signature",
    url: "https://lawcom.gov.uk/project/electronic-execution-of-documents/",
    description:
      "Adapter contract for an electronic signature provider. The Law Commission's Electronic execution of documents project is the reference for the legal position on electronic execution in England and Wales. Execution requirements for wills under the Wills Act 1837 are a separate question and are not addressed by this adapter. No provider is selected and no signing is performed in this build.",
    direction: "write",
    auth: "Provider-specific API key or OAuth client held by the firm. The adapter contract requires the provider name, key and webhook secret to be supplied through the environment.",
    envKeys: ["ESIGN_PROVIDER", "ESIGN_API_KEY", "ESIGN_WEBHOOK_SECRET"],
    capabilities: [
      "send a document for signature (write)",
      "record signature events and certificate metadata (write)",
    ],
    dataShared: [
      "signer name and email address",
      "document title and SHA-256 hash",
      "signature event metadata and timestamps",
    ],
    appliesTo: ["All"],
    status: "planned",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "s3-document-storage",
    name: "S3-compatible document storage",
    provider: "S3-compatible object storage (operator-selected)",
    category: "storage",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html",
    description:
      "Object storage for client documents using the Amazon S3 REST API or a compatible provider. The API reference describes the REST interface; a production deployment would enable versioning, server-side encryption and a bucket policy limited to the firm.",
    direction: "read-write",
    auth: "Access key ID and secret access key scoped to one bucket, with server-side encryption and a least-privilege bucket policy.",
    envKeys: [
      "S3_ENDPOINT",
      "S3_REGION",
      "S3_BUCKET",
      "S3_ACCESS_KEY_ID",
      "S3_SECRET_ACCESS_KEY",
    ],
    capabilities: [
      "store and version documents (write)",
      "read documents and object metadata",
      "delete documents subject to the retention policy (write)",
    ],
    dataShared: [
      "client documents, correspondence and evidence uploads",
      "object metadata such as document type, matter reference and retention tag",
    ],
    appliesTo: ["All"],
    status: "planned",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "audit-export",
    name: "Append-only audit export",
    provider: "Firm-selected append-only sink (adapter contract)",
    category: "data",
    url: "https://www.ncsc.gov.uk/collection/10-steps/logging-and-monitoring",
    description:
      "Append-only export of audit events to a firm-controlled sink so that access and approval history survives outside the application. The NCSC logging and monitoring guidance is the reference for designing systems that can detect and investigate incidents.",
    direction: "write",
    auth: "Write-only token scoped to one append-only stream; the application is granted no read or delete permission.",
    envKeys: ["AUDIT_EXPORT_ENDPOINT", "AUDIT_EXPORT_TOKEN"],
    capabilities: ["append audit events (write)"],
    dataShared: [
      "actor identifier, action, matter reference, timestamp and record version",
      "approval decisions and reasons",
    ],
    appliesTo: ["All"],
    status: "planned",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
  {
    id: "govuk-notify",
    name: "GOV.UK Notify",
    provider: "Government Digital Service",
    category: "data",
    url: "https://www.notifications.service.gov.uk/",
    description:
      "Government notification service for sending emails, text messages and letters from templates. The Notify site describes sending messages manually or through the API and invites central government, local authorities and the NHS to use it, so a private firm would need an equivalent provider.",
    direction: "write",
    auth: "GOV.UK Notify API key (bearer token) scoped to one service, plus the template identifier for each message.",
    envKeys: ["GOVUK_NOTIFY_API_KEY", "GOVUK_NOTIFY_TEMPLATE_ID"],
    capabilities: ["send an email, text message or letter from a template (write)"],
    dataShared: [
      "recipient email address, phone number or postal address",
      "template personalisation fields such as matter reference and deadline date",
    ],
    appliesTo: ["All"],
    status: "not-integrated",
    requiresApproval: true,
    checkedOn: CHECKED_ON,
  },
];

export const connectorById = (id: string): Connector | undefined =>
  CONNECTORS.find((connector) => connector.id === id);

export function connectorsForModule(module: Module): Connector[] {
  return CONNECTORS.filter((connector) =>
    connector.appliesTo.some((entry) => entry === "All" || entry === module),
  );
}

/**
 * Reports whether the environment variable NAMES a connector declares are present. Values are
 * never returned, logged or compared beyond a non-empty check. A connector with no declared keys
 * (a public page or feed) is reported as configured. An unknown id is reported as not configured.
 */
export function connectorReadiness(
  id: string,
  env: Record<string, string | undefined>,
): { configured: boolean; missing: string[] } {
  const connector = connectorById(id);
  if (!connector) return { configured: false, missing: [] };
  const missing = connector.envKeys.filter((key) => {
    const value = env[key];
    return typeof value !== "string" || value.trim() === "";
  });
  return { configured: missing.length === 0, missing };
}

/**
 * Policy gate for a single connector action. Reads are permitted where the connector declares a
 * read capability. Any write, submit, sign or payment action is blocked unless a human approval
 * has been recorded, whatever the connector's integration status. An allowed result is a policy
 * decision only: this build performs no live calls, so an approved write would still have to be
 * carried out by a human in the official service.
 */
export function validateConnectorUse(
  id: string,
  action: "read" | "write",
  opts: { humanApproved: boolean },
): { allowed: boolean; reason: string } {
  const connector = connectorById(id);
  if (!connector) return { allowed: false, reason: `Unknown connector: ${id}` };
  const canRead = connector.direction === "read" || connector.direction === "read-write";
  const canWrite = connector.direction === "write" || connector.direction === "read-write";
  if (action === "read") {
    if (!canRead) {
      return {
        allowed: false,
        reason: `${connector.name} declares no read capability; only write actions are described.`,
      };
    }
    return {
      allowed: true,
      reason: `${connector.name} is read-capable. A read makes no change to the external service.`,
    };
  }
  if (!canWrite) {
    return { allowed: false, reason: `${connector.name} declares no write capability.` };
  }
  if (!opts.humanApproved) {
    return {
      allowed: false,
      reason: `${connector.name} can write, submit, sign or pay. A named human must approve the action before it may proceed; no approval was recorded.`,
    };
  }
  return {
    allowed: true,
    reason: `${connector.name}: write permitted by policy because a human approval was recorded. This build makes no live calls; the approved action must still be carried out by a human in the official service.`,
  };
}

/**
 * Deterministic JSON manifest of the registry. Connectors are ordered by id, keys are emitted in a
 * fixed order and no environment values, timestamps or machine-specific data are included, so two
 * calls return identical text.
 */
export function exportConnectorManifest(): string {
  const connectors = [...CONNECTORS].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return JSON.stringify(
    {
      manifest: "estatepilot-connector-manifest",
      manifestVersion: 1,
      generatedBy: "lib/connectors.ts",
      liveCalls: false,
      policy: {
        writesRequireHumanApproval: true,
        envValuesIncluded: false,
        note: "Env keys are names only. No connector is integrated in this build; every status is 'planned' or 'not-integrated'. The manifest is a contract record, not legal advice.",
      },
      count: connectors.length,
      connectors,
    },
    null,
    2,
  );
}
