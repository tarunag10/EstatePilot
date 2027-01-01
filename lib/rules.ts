import type { Module } from "./domain.ts";
import { AUTHORITIES } from "./authorities.ts";

// Rule register for the EstatePilot practice pack.
// Each rule states what a practitioner would apply it to and points at one or more entries in
// lib/authorities.ts. automation "deterministic" is used only where the rule can be checked
// mechanically from matter fields; entitlement, capacity, tax and relief decisions stay "review-only".

export type Rule = {
  id: string;
  title: string;
  module: Module | "All";
  statement: string;          // the rule as a practitioner would apply it
  authorityIds: string[];     // must all exist in lib/authorities.ts
  automation: "deterministic" | "review-only";
  checkedOn: string;
  note?: string;
};

const CHECKED = "2027-01-01";

// Rules may not claim a check date later than the date this register was assembled.
const REGISTER_DATE = "2027-01-01";

const MODULES: (Module | "All")[] = ["Probate", "LPA", "Wills", "Accounts", "Trusts", "All"];

export const RULES: Rule[] = [
  // ---------------------------------------------------------------- Probate
  {
    id: "probate-death-record",
    title: "Deceased name and date of death recorded",
    module: "Probate",
    statement:
      "Before any probate application is prepared, the matter records the deceased's full name and a valid date of death.",
    authorityIds: ["ncpr1987", "gov-applying-probate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-death-certificate",
    title: "Death certificate recorded and confirmed",
    module: "Probate",
    statement:
      "A death certificate record is present and confirmed with a dated excerpt before the grant application is treated as ready.",
    authorityIds: ["ncpr1987", "hmcts-pa1p-guide"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-route-confirmed",
    title: "Application route confirmed",
    module: "Probate",
    statement:
      "The application route (testate or intestate) is recorded; an unknown route blocks preparation because the correct form and applicant depend on it.",
    authorityIds: ["ncpr1987", "gov-probate-before"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-will-evidence",
    title: "Original will recorded for a testate estate",
    module: "Probate",
    statement:
      "Where the route is testate, a will record is present and confirmed, including any codicils, before the application is prepared.",
    authorityIds: ["wa1837-s9", "ncpr1987"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-personal-representative",
    title: "Proposed personal representative recorded",
    module: "Probate",
    statement:
      "A named executor (testate) or administrator (intestate) is recorded before an application is submitted for review.",
    authorityIds: ["aea1925-s46", "ncpr1987"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-grant-route",
    title: "Grant route confirmed",
    module: "Probate",
    statement:
      "The grant route is confirmed before drafting; grants with will annexed and renunciation routes are flagged for separate practitioner review.",
    authorityIds: ["ncpr1987", "hmcts-myhmcts-probate"],
    automation: "deterministic",
    checkedOn: CHECKED,
    note: "Detects an unconfirmed route; the legal effect of a renunciation or will-annexed grant is review-only.",
  },
  {
    id: "probate-grant-date",
    title: "Grant date recorded after grant",
    module: "Probate",
    statement:
      "A valid grant date is recorded once the matter reaches the 'Grant recorded' stage or any later stage.",
    authorityIds: ["gov-probate-estate", "hmcts-myhmcts-probate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-inventory-present",
    title: "Asset and liability inventory started",
    module: "Probate",
    statement:
      "At least one asset or liability is recorded before the inventory is treated as started; an empty inventory blocks the estate value work.",
    authorityIds: ["hmrc-valuing-estate", "gov-applying-probate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-valuation-complete",
    title: "Every asset and liability has a value",
    module: "Probate",
    statement:
      "Each asset and liability carries a non-negative integer pence value. An unknown value is never treated as zero.",
    authorityIds: ["hmrc-valuing-estate", "ihta1984-s4"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-valuation-date",
    title: "Valuations dated at the date of death",
    module: "Probate",
    statement:
      "Each asset and liability value is dated at the date of death recorded for the matter.",
    authorityIds: ["hmrc-valuing-estate", "ihta1984-s4"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-ownership-resolved",
    title: "Ownership recorded for every asset",
    module: "Probate",
    statement:
      "Ownership is recorded for every asset; an unknown ownership status blocks reliance on the inventory because it affects what passes through the estate.",
    authorityIds: ["hmrc-valuing-estate", "aea1925-s46"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-tenancy-share",
    title: "Tenancy in common share recorded",
    module: "Probate",
    statement:
      "Where an asset is held as tenants in common, the deceased's percentage share is recorded as a number greater than 0 and no more than 100.",
    authorityIds: ["hmrc-valuing-estate", "ihta1984-s4"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-joint-ownership-review",
    title: "Joint ownership requires review",
    module: "Probate",
    statement:
      "Jointly owned assets are flagged for review: the gross recorded figure is not a probate or Inheritance Tax determination, and the beneficial interest must be assessed.",
    authorityIds: ["hmrc-valuing-estate", "ihta1984-s4"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "probate-iht-route",
    title: "Inheritance Tax reporting route reviewed",
    module: "Probate",
    statement:
      "The Inheritance Tax reporting route (excepted estate or full account) is recorded as reviewed by the practitioner before the application is submitted.",
    authorityIds: ["hmrc-iht400-notes", "hmrc-reporting-excepted", "excepted-estates-2004"],
    automation: "deterministic",
    checkedOn: CHECKED,
    note: "Detects an unreviewed route. The choice between excepted and full reporting is review-only.",
  },
  {
    id: "probate-hmrc-code",
    title: "HMRC reference or code recorded for a full account",
    module: "Probate",
    statement:
      "Where the full account route has been reviewed, the HMRC reference or unique code is recorded before the grant application is submitted.",
    authorityIds: ["hmrc-iht400-notes", "hmcts-myhmcts-probate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "probate-excepted-estate-qualification",
    title: "Excepted estate qualification is review-only",
    module: "Probate",
    statement:
      "Whether an estate qualifies as an excepted estate depends on the statutory conditions in force at the date of death; a value alone is not a qualification.",
    authorityIds: ["excepted-estates-2004", "hmrc-reporting-excepted"],
    automation: "review-only",
    checkedOn: CHECKED,
    note: "The regulations are amended over time; historical thresholds must not be applied without checking the current text.",
  },
  {
    id: "probate-intestacy-entitlement",
    title: "Intestacy entitlement is review-only",
    module: "Probate",
    statement:
      "Statutory entitlement on intestacy is determined by the practitioner under Administration of Estates Act 1925 ss 46 and 47; the matter record does not distribute the estate automatically.",
    authorityIds: ["aea1925-s46", "aea1925-s47"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "probate-spouse-exemption",
    title: "Spouse or civil partner exemption is review-only",
    module: "Probate",
    statement:
      "A claim to spouse or civil partner exemption is reviewed on the facts and recorded with a rationale, including any residence or domicile limits.",
    authorityIds: ["ihta1984-s18"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "probate-charity-exemption",
    title: "Charity exemption is review-only",
    module: "Probate",
    statement:
      "A claim to charity exemption is reviewed on the facts, including the status of the recipient and any conditions attached to the gift.",
    authorityIds: ["ihta1984-s23"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "probate-business-relief",
    title: "Business relief is review-only",
    module: "Probate",
    statement:
      "Business relief is reviewed against the ownership conditions and the nature of the business interest, and supported by IHT413 where claimed.",
    authorityIds: ["ihta1984-s106"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "probate-transferable-nrb",
    title: "Transferable nil rate band claim reviewed",
    module: "Probate",
    statement:
      "A claim to transfer unused nil rate band is made on IHT402 within the period allowed by HMRC guidance and reviewed against the first spouse's estate.",
    authorityIds: ["ihta1984-s8A", "hmrc-iht400-notes"],
    automation: "review-only",
    checkedOn: CHECKED,
    note: "The IHT400 notes give a 24-month period from the end of the month of death for an IHT402 claim.",
  },
  {
    id: "probate-rnrb",
    title: "Residence nil rate band claim reviewed",
    module: "Probate",
    statement:
      "A residence nil rate band claim is reviewed against HMRC guidance and made on IHT435, with IHT436 where a transferred amount is claimed.",
    authorityIds: ["hmrc-rnrb-claim", "hmrc-ihtm46004"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "probate-gifts-seven-years",
    title: "Lifetime gifts in the seven years before death reviewed",
    module: "Probate",
    statement:
      "Lifetime gifts and transfers of value in the 7 years before death are listed on IHT403 and reviewed for exemption and reservation of benefit.",
    authorityIds: ["hmrc-iht400-notes", "ihta1984-s7"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "probate-iht400-deadline",
    title: "IHT400 deadline and interest start date",
    module: "Probate",
    statement:
      "IHT400 is delivered within 12 months of the date of death, and interest runs from the first day of the seventh month after the month of death; the deadline is computed for review and not asserted as met.",
    authorityIds: ["hmrc-iht400-notes"],
    automation: "review-only",
    checkedOn: CHECKED,
    note: "Figures are from the IHT400 notes; compute against the recorded date of death.",
  },

  // ---------------------------------------------------------------- LPA
  {
    id: "lpa-single-donor",
    title: "Exactly one donor record",
    module: "LPA",
    statement:
      "The LPA file records exactly one donor; missing or multiple donor records block the signing review.",
    authorityIds: ["mca2005-s9", "opg-lpa-forms"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-attorney-present",
    title: "At least one attorney recorded",
    module: "LPA",
    statement:
      "At least one attorney is recorded before the signing sequence is reviewed.",
    authorityIds: ["mca2005-s9", "opg-lp12"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-single-certificate-provider",
    title: "Exactly one certificate provider",
    module: "LPA",
    statement:
      "The LPA file records exactly one certificate provider for the supported signing scenario.",
    authorityIds: ["mca2005-s9", "opg-lpa-forms"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-certificate-provider-conflict",
    title: "Certificate provider independence check",
    module: "LPA",
    statement:
      "A certificate provider whose recorded name matches the donor, an attorney or a replacement attorney is flagged for review before approval.",
    authorityIds: ["mca2005-s9", "opg-lpa-avoid-errors"],
    automation: "deterministic",
    checkedOn: CHECKED,
    note: "Name matching only; eligibility and independence are review-only.",
  },
  {
    id: "lpa-form-version-recorded",
    title: "LPA form version recorded",
    module: "LPA",
    statement:
      "The applicable LPA form and its version are recorded for the matter before the pack is reviewed.",
    authorityIds: ["opg-lpa-forms", "opg-lp12"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-appointment-method",
    title: "Attorney appointment method recorded",
    module: "LPA",
    statement:
      "Whether the attorneys act jointly or jointly and severally is recorded; an unrecorded method blocks the review.",
    authorityIds: ["lpa-regs-2007", "opg-lp12"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-continuation-sheet-signature",
    title: "Continuation sheet signature recorded",
    module: "LPA",
    statement:
      "Where continuation sheets are recorded, a continuation signature entry is present in the signature register.",
    authorityIds: ["opg-lp12", "opg-lpa-forms"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-section-5",
    title: "Section 5 applies to LP1H only",
    module: "LPA",
    statement:
      "An LP1H file requires exactly one section 5 (life-sustaining treatment) signature; an LP1F file must not contain a section 5 signature.",
    authorityIds: ["mca2005-s9", "opg-lp12"],
    automation: "deterministic",
    checkedOn: CHECKED,
    note: "Detects presence and count. The decision recorded in section 5 is review-only.",
  },
  {
    id: "lpa-signing-order",
    title: "Signing order respected",
    module: "LPA",
    statement:
      "The signing dates follow the order in the LP12 guide: donor (section 9), certificate provider (section 10), attorneys (section 11), then the registration applicant.",
    authorityIds: ["mca2005-s9", "opg-lp12"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-same-day-order",
    title: "Same-day signing sequence confirmed",
    module: "LPA",
    statement:
      "Where signatures are recorded on the same date, the practitioner confirms the actual sequence; dates alone do not prove order.",
    authorityIds: ["opg-lp12", "opg-lpa-avoid-errors"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-witness-conflict",
    title: "Witness conflict check",
    module: "LPA",
    statement:
      "An attorney or replacement attorney recorded as witness for the donor or section 5, a donor recorded as attorney witness, or a signatory recorded as their own witness is flagged.",
    authorityIds: ["mca2005-s9", "opg-lpa-avoid-errors"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-lp3-notification",
    title: "LP3 notification recorded where a person is named",
    module: "LPA",
    statement:
      "Where a person to notify is named in the LPA, the notification status and its evidence are recorded before the registration signature is treated as ready.",
    authorityIds: ["lpa-regs-2007", "opg-lp12"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-lp3-order",
    title: "LP3 notification before the registration signature",
    module: "LPA",
    statement:
      "A recorded LP3 notification dated after the registration applicant's signature, or on the same day without confirmation of sequence, is flagged for review.",
    authorityIds: ["opg-lp12", "lpa-regs-2007"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-applicant-eligible",
    title: "Registration applicant is the donor or an attorney",
    module: "LPA",
    statement:
      "The registration applicant recorded in the signature register matches a recorded donor or attorney.",
    authorityIds: ["lpa-regs-2007", "opg-lp12"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-capacity-review",
    title: "Donor capacity and certificate provider eligibility are review-only",
    module: "LPA",
    statement:
      "Whether the donor had capacity to make the LPA and whether the certificate provider was eligible are practitioner decisions under the Mental Capacity Act 2005; the register does not certify either.",
    authorityIds: ["mca2005-s1", "mca2005-s2", "mca2005-s3", "mca2005-s9"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "lpa-unusual-signing",
    title: "Unusual signing scenarios are review-only",
    module: "LPA",
    statement:
      "Signing by direction, multiple applicants and other scenarios outside the standard sequence are reviewed against OPG guidance and examples before approval.",
    authorityIds: ["mca2005-s9", "opg-lp12", "opg-lpa-valid-examples"],
    automation: "review-only",
    checkedOn: CHECKED,
  },

  // ---------------------------------------------------------------- Wills
  {
    id: "wills-single-testator",
    title: "Exactly one testator record",
    module: "Wills",
    statement: "The will file records exactly one testator before instructions are drafted.",
    authorityIds: ["wa1837-s9", "gov-will-legal"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-executor",
    title: "Executor appointment recorded",
    module: "Wills",
    statement: "At least one proposed executor is recorded before the instructions are treated as complete.",
    authorityIds: ["wa1837-s9", "gov-will-legal"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-revocation",
    title: "Revocation instructions reviewed",
    module: "Wills",
    statement:
      "Instructions to revoke earlier wills are recorded; retaining an earlier will or leaving revocation unreviewed is flagged for bespoke drafting.",
    authorityIds: ["wa1837-s18", "gov-will-legal"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-substitute-gift",
    title: "Substitute gift instructions recorded",
    module: "Wills",
    statement:
      "Instructions are recorded for gifts that fail or for beneficiaries who die before the testator.",
    authorityIds: ["wa1837-s33", "gov-will-legal"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-residue-total",
    title: "Residuary shares total 100%",
    module: "Wills",
    statement:
      "Residuary gifts are recorded with shares that total 100%; a shortfall or excess is flagged for drafting review, not treated as an entitlement.",
    authorityIds: ["wa1837-s9", "gov-will-legal"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-gift-beneficiary",
    title: "Every gift links to a beneficiary",
    module: "Wills",
    statement:
      "Each gift instruction links to a recorded beneficiary with a name, and the instruction is not blank.",
    authorityIds: ["wa1837-s9", "gov-will-legal"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-execution-record",
    title: "Execution record complete",
    module: "Wills",
    statement:
      "If an execution record is started, it records a valid execution date and both witness names; a partial record is flagged for correction.",
    authorityIds: ["wa1837-s9", "gov-will-legal"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-witness-conflict",
    title: "Proposed witness is not a beneficiary",
    module: "Wills",
    statement:
      "A proposed witness who is also the testator or a beneficiary is flagged for review, including spouses and civil partners of beneficiaries.",
    authorityIds: ["wa1837-s15"],
    automation: "deterministic",
    checkedOn: CHECKED,
    note: "Name matching only; witness eligibility and spouse or civil partner status are review-only.",
  },
  {
    id: "wills-execution-witness-conflict",
    title: "Execution witness conflict",
    module: "Wills",
    statement:
      "Where witnesses are recorded at execution, a witness matching the testator, a beneficiary or the other witness is flagged.",
    authorityIds: ["wa1837-s15", "wa1837-s9"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "wills-capacity-review",
    title: "Testamentary capacity is review-only",
    module: "Wills",
    statement:
      "Whether the testator had capacity to make the will, and knew of and approved its contents, is a practitioner decision; the register does not assess or certify it.",
    authorityIds: ["mca2005-s1", "mca2005-s2", "mca2005-s3"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "wills-marriage-revocation",
    title: "Marriage or civil partnership revocation is review-only",
    module: "Wills",
    statement:
      "Whether a marriage or civil partnership revokes an existing will, or falls within an exception, is reviewed against Wills Act 1837 s 18 on the facts.",
    authorityIds: ["wa1837-s18"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "wills-statutory-will",
    title: "Statutory will applications use the Court of Protection route",
    module: "Wills",
    statement:
      "Where a will is needed for a person who lacks capacity, the application is made to the Court of Protection using COP1, COP1C and COP3, following COP GN8.",
    authorityIds: ["cop-rules-2017", "cop-gn8", "hmcts-cop-forms-collection"],
    automation: "review-only",
    checkedOn: CHECKED,
  },

  // ---------------------------------------------------------------- Accounts
  {
    id: "accounts-opening-balance",
    title: "Opening and statement balances recorded",
    module: "Accounts",
    statement:
      "Both the opening book balance and the closing statement balance are recorded as non-negative integer pence before reconciliation is attempted.",
    authorityIds: ["sra-accounts-rules"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "accounts-ledger-complete",
    title: "Every ledger entry is complete",
    module: "Accounts",
    statement:
      "Each ledger entry records a description, a valid date, an integer pence amount and confirmed evidence.",
    authorityIds: ["sra-accounts-rules", "gov-distribute-estate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "accounts-unknown-amounts",
    title: "Unknown amounts are not treated as zero",
    module: "Accounts",
    statement:
      "A missing or invalid amount makes the reconciliation incomplete; the book balance is not reported as if the unknown entry were nil.",
    authorityIds: ["sra-accounts-rules", "gov-distribute-estate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "accounts-reconcile",
    title: "Book balance agrees with the statement",
    module: "Accounts",
    statement:
      "The book balance calculated from opening balance plus receipts, realisations and income less expenses, tax and distributions equals the closing statement balance.",
    authorityIds: ["sra-accounts-rules", "gov-distribute-estate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "accounts-reserve-exceeds",
    title: "Recorded reserve exceeds the book balance",
    module: "Accounts",
    statement:
      "Where a reserve is recorded and it exceeds the calculated book balance, the reserve and available cash are flagged for review before distribution.",
    authorityIds: ["sra-accounts-rules", "gov-distribute-estate"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "accounts-client-money",
    title: "Estate money is client money",
    module: "Accounts",
    statement:
      "Money the firm holds while administering an estate is client money; its receipt, holding, interest and withdrawal are reviewed against the SRA Accounts Rules 2019.",
    authorityIds: ["sra-accounts-rules"],
    automation: "review-only",
    checkedOn: CHECKED,
    note: "Rule numbers and record-retention periods are not reproduced here; confirm the current rules.",
  },
  {
    id: "accounts-distribution-approval",
    title: "Estate accounts approved before final distribution",
    module: "Accounts",
    statement:
      "The practitioner confirms liabilities and tax are settled and the estate accounts are approved by the personal representatives before final distribution.",
    authorityIds: ["gov-distribute-estate", "step-guidance-notes"],
    automation: "review-only",
    checkedOn: CHECKED,
  },

  // ---------------------------------------------------------------- Trusts
  {
    id: "trusts-trustee-recorded",
    title: "At least one trustee recorded",
    module: "Trusts",
    statement:
      "The trust file records at least one trustee before the trust review is treated as ready.",
    authorityIds: ["ta1925-s36", "hmrc-trs-register"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "trusts-trs-status",
    title: "Trust registration status reviewed",
    module: "Trusts",
    statement:
      "The TRS registration status is recorded as reviewed; an unreviewed status blocks the trust review.",
    authorityIds: ["hmrc-trs-register", "hmrc-trs-check"],
    automation: "deterministic",
    checkedOn: CHECKED,
    note: "Detects an unreviewed status. Whether the trust is registrable is review-only.",
  },
  {
    id: "trusts-trs-reference",
    title: "TRS reference recorded when registered",
    module: "Trusts",
    statement:
      "Where the trust is recorded as registered, a TRS reference is recorded for the matter.",
    authorityIds: ["hmrc-trs-register"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "trusts-trs-update",
    title: "TRS update flagged when required",
    module: "Trusts",
    statement:
      "Where the matter records that a TRS update is required, the update is completed before the trust review is signed off.",
    authorityIds: ["hmrc-trs-register", "hmrc-trs-manual"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "trusts-trustee-event",
    title: "Trustee appointment or retirement recorded with a date",
    module: "Trusts",
    statement:
      "Each recorded trustee appointment or retirement has a trustee name and a valid event date.",
    authorityIds: ["ta1925-s36", "hmrc-trs-manual"],
    automation: "deterministic",
    checkedOn: CHECKED,
  },
  {
    id: "trusts-trs-registerability",
    title: "TRS registerability is review-only",
    module: "Trusts",
    statement:
      "Whether a trust must be registered on the TRS, and any exemption, is decided by the practitioner on the facts against HMRC guidance and the Money Laundering Regulations 2017.",
    authorityIds: ["hmrc-trs-check", "mlr2017", "hmrc-trs-manual"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "trusts-iht100-event",
    title: "IHT100 chargeable event form selection is review-only",
    module: "Trusts",
    statement:
      "Where an Inheritance Tax chargeable event occurs on a trust, the practitioner selects the correct IHT100 event form, completes the IHT100 account and checks the reporting and payment periods in HMRC guidance.",
    authorityIds: ["hmrc-iht100-guidance", "hmrc-ihtm10651", "hmrc-trusts-iht"],
    automation: "review-only",
    checkedOn: CHECKED,
  },

  // ---------------------------------------------------------------- All modules
  {
    id: "all-aml-cdd",
    title: "AML customer due diligence before acting",
    module: "All",
    statement:
      "Identity, beneficial ownership and the purpose of the engagement are verified and recorded before the firm acts, in line with the Money Laundering Regulations 2017 and SRA requirements.",
    authorityIds: ["mlr2017", "sra-code-conduct"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "all-poca-reporting",
    title: "Suspicion of money laundering must be reported",
    module: "All",
    statement:
      "Where there is knowledge or suspicion of money laundering, the firm's MLRO is informed and a report considered under Proceeds of Crime Act 2002 s 330 without tipping off the client.",
    authorityIds: ["poca2002-s330", "mlr2017"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "all-lawful-basis",
    title: "Lawful basis documented before processing",
    module: "All",
    statement:
      "A lawful basis for processing personal data is identified and documented before processing begins.",
    authorityIds: ["ico-lawful-basis"],
    automation: "review-only",
    checkedOn: CHECKED,
  },
  {
    id: "all-retention",
    title: "Retention justified and documented",
    module: "All",
    statement:
      "Personal data is kept no longer than necessary for the purpose, with a documented retention policy; UK GDPR does not set fixed retention periods.",
    authorityIds: ["ico-storage-limitation", "sra-accounts-rules"],
    automation: "review-only",
    checkedOn: CHECKED,
    note: "No retention period is asserted here; confirm against the firm's policy and any statutory or regulatory requirement.",
  },
];

const RULE_INDEX: ReadonlyMap<string, Rule> = new Map(RULES.map((rule) => [rule.id, rule]));
const AUTHORITY_INDEX: ReadonlySet<string> = new Set(AUTHORITIES.map((authority) => authority.id));

export const ruleById = (id: string): Rule | undefined => RULE_INDEX.get(id);

export function rulesForModule(module: Module): Rule[] {
  return RULES.filter((rule) => rule.module === module || rule.module === "All");
}

export function rulesByAuthority(authorityId: string): Rule[] {
  return RULES.filter((rule) => rule.authorityIds.includes(authorityId));
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

// Structural and referential checks over the shipped register. Returns a list of problems;
// an empty array means the register is internally consistent.
export function validateRuleRegister(): string[] {
  const problems: string[] = [];
  const seenIds = new Set<string>();
  for (const rule of RULES) {
    if (!rule.id.trim()) problems.push("Rule with empty id");
    if (seenIds.has(rule.id)) problems.push(rule.id + ": duplicate rule id");
    seenIds.add(rule.id);
    if (rule.title.trim().length < 4) problems.push(rule.id + ": title is missing or too short");
    if (rule.statement.trim().length < 20) problems.push(rule.id + ": statement is missing or too short");
    if (!MODULES.includes(rule.module)) problems.push(rule.id + ": unknown module " + String(rule.module));
    if (rule.automation !== "deterministic" && rule.automation !== "review-only") {
      problems.push(rule.id + ": unknown automation value " + String(rule.automation));
    }
    if (rule.authorityIds.length === 0) problems.push(rule.id + ": no authorityIds");
    if (new Set(rule.authorityIds).size !== rule.authorityIds.length) {
      problems.push(rule.id + ": duplicate authorityIds");
    }
    for (const authorityId of rule.authorityIds) {
      if (!AUTHORITY_INDEX.has(authorityId)) {
        problems.push(rule.id + ": authorityId does not resolve: " + authorityId);
      }
    }
    if (!isValidIsoDate(rule.checkedOn)) {
      problems.push(rule.id + ": checkedOn is not an ISO date");
    } else if (rule.checkedOn > REGISTER_DATE) {
      problems.push(rule.id + ": checkedOn is after the register date " + REGISTER_DATE);
    }
  }
  return problems;
}
