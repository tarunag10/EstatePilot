import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("probate evidence, inventory, export and blocked approval", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Mabel Rowan estate" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Inventory", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Family property" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Draft request" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Correspondence draft" }),
  ).toBeVisible();
  await page.getByRole("button",{name:"Close dialog"}).click();
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(
    page.getByRole("button", { name: "Record demo approval" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Open documents" }).click();
  await page.getByText("Other exports",{exact:true}).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download JSON (.json)" }).click();
  expect((await download).suggestedFilename()).toBe("EP-003-matter-data.json");
});
test("testate approval locks edits until reopened", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Eleanor Vale estate/ }).click();
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await page
    .getByLabel("Review rationale")
    .fill("Synthetic file review completed");
  await page.getByRole("button", { name: "Record demo approval" }).click();
  await expect(
    page.getByText("Demo practitioner approval recorded."),
  ).toBeVisible();
  await expect(page.locator(".lock-notice")).toBeVisible();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  const notes = page.getByLabel("Matter notes (fictional only)");
  await notes.fill("Changed synthetic detail");
  await expect(notes).toHaveValue("");
  await expect(page.getByText(/approved and locked/).first()).toBeVisible();
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(page.getByRole("heading", { name: "Reopen for edits" })).toBeVisible();
  await page.getByLabel("Review rationale").fill("Reopen to correct the file");
  await page.getByRole("button", { name: "Reopen for edits" }).click();
  await expect(page.getByText(/Matter reopened as revision/)).toBeVisible();
  await expect(page.getByText("Superseded")).toBeVisible();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await notes.fill("Changed synthetic detail");
  await expect(notes).toHaveValue("Changed synthetic detail");
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(page.getByText("Superseded")).toBeVisible();
  await page.getByLabel("Review rationale").fill("Review completed after reopening");
  await expect(page.getByRole("button", { name: "Record demo approval" })).toBeEnabled();
});
test("LPA and accounts show actionable findings", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Iris Fen · LP1F/ }).click();
  await page.getByRole("button", { name: "Signing checks" }).click();
  await expect(
    page.getByRole("heading", { name: "Signing sequence" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(
    page.getByRole("heading", { name: "Signing order conflict" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Vale estate · accounts/ }).click();
  await page.getByRole("button", { name: "Ledger", exact: true }).click();
  await expect(page.getByText("-£500.00")).toBeVisible();
  await page.getByLabel("Statement closing cash (GBP)").fill("10000");
  await expect(page.getByText("£0.00", { exact: true })).toBeVisible();
});
test("mobile navigation and no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "Wills 2" }).click();
  await expect(
    page.getByRole("heading", { name: "Nora Lake · will instructions" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("automated accessibility scan of overview", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
test("review viewport and actual rendered navigation", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Mabel Rowan estate" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Assist", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Evidence-linked assistance" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.screenshot({
    path: testInfo.outputPath("desktop.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("mobile.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("practice portfolio filters, new fictional matter, and direct blocker navigation", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button",{name:"Practice overview"}).click();
  await expect(page.getByRole("heading",{name:"Practice overview"})).toBeVisible();
  await page.getByRole("button",{name:"View matters requiring action"}).click();
  await expect(page.locator(".portfolio-row").filter({hasText:"Mabel Rowan estate"})).toBeVisible();
  await expect(page.locator(".portfolio-row").filter({hasText:"Eleanor Vale estate"})).toHaveCount(0);
  await page.locator(".portfolio-row").filter({hasText:"Mabel Rowan estate"}).getByRole("button",{name:"Open matter"}).click();
  await expect(page.getByRole("heading",{name:"Review findings"})).toBeVisible();
  await page.locator(".finding").filter({hasText:"Missing or invalid valuation"}).getByRole("button",{name:"Open inventory"}).click();
  await expect(page.getByRole("heading",{name:"Assets & liabilities"})).toBeVisible();
  await page.getByRole("button",{name:"New fictional matter"}).click();
  await page.getByLabel("Fictional matter name").fill("Practice example");
  await page.getByRole("button",{name:"Create fictional matter"}).click();
  await expect(page.getByRole("heading",{name:"Practice example"})).toBeVisible();
  await expect(page.getByText("New fictional matter created.")).toBeVisible();
});
test("evidence inspector opens source record, responds to escape, and review brief exports",async ({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:"Assist",exact:true}).click();
  await page.locator(".evidence-link").first().click();
  await expect(page.getByRole("dialog",{name:"Evidence inspector"})).toBeVisible();
  await expect(page.getByText("Fictional source excerpt")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator(".evidence-link").first().click();
  await page.getByRole("button",{name:"Open evidence record"}).click();
  await expect(page.getByRole("heading",{name:"Evidence register"})).toBeVisible();
  await expect(page.locator(".highlight-record")).toBeVisible();
  const pending=page.waitForEvent("download");
  await page.getByRole("button",{name:"Review brief"}).click();
  expect((await pending).suggestedFilename()).toBe("EP-003-review-brief.txt");
});
test("undo and reset confirmation preserve clear control",async ({page})=>{
  await page.goto("/");
  await page.getByLabel("Matter notes (fictional only)").fill("Synthetic change");
  await page.getByRole("button",{name:"Undo edit"}).click();
  await expect(page.getByLabel("Matter notes (fictional only)")).toHaveValue("");
  await page.getByLabel("Matter notes (fictional only)").fill("Keep note");
  await page.getByRole("button",{name:"Reset synthetic data"}).click();
  await page.getByRole("button",{name:"Cancel"}).click();
  await expect(page.getByLabel("Matter notes (fictional only)")).toHaveValue("Keep note");
  await page.getByRole("button",{name:"Reset synthetic data"}).click();
  await page.getByRole("button",{name:"Reset all fictional data"}).click();
  await expect(page.getByLabel("Matter notes (fictional only)")).toHaveValue("");
});
test("fictional work persists in this browser, undo is multi-step, and reset clears storage", async ({page}) => {
  await page.goto("/");
  const notes = page.getByLabel("Matter notes (fictional only)");
  await expect(page.getByText("Saved in this browser")).toBeVisible();
  await notes.fill("First synthetic note");
  await notes.fill("Second synthetic note");
  await expect(page.locator(".undo-count")).toHaveText("2");
  await expect(page.getByText("Saved in this browser")).toBeVisible();
  await page.getByRole("button", { name: "Undo edit" }).click();
  await expect(notes).toHaveValue("First synthetic note");
  await page.getByRole("button", { name: "Undo edit" }).click();
  await expect(notes).toHaveValue("");
  await expect(page.getByRole("button", { name: "Undo edit" })).toBeDisabled();
  await notes.fill("Persisted synthetic note");
  await page.reload();
  await expect(notes).toHaveValue("Persisted synthetic note");
  await expect(page.getByRole("button", { name: "Undo edit" })).toBeDisabled();
  await page.getByRole("button", { name: "Reset synthetic data" }).click();
  await page.getByRole("button", { name: "Reset all fictional data" }).click();
  await expect(notes).toHaveValue("");
  await page.reload();
  await expect(notes).toHaveValue("");
});
test("fictional matter can be deleted with confirmation and reset restores the sample set", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Delete matter" }).click();
  const dialog = page.getByRole("dialog", { name: "Delete fictional matter?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Mabel Rowan estate" })).toBeVisible();
  await page.getByRole("button", { name: "Delete matter" }).click();
  await page.getByRole("dialog", { name: "Delete fictional matter?" }).getByRole("button", { name: "Delete matter" }).click();
  await expect(page.getByRole("heading", { name: "Eleanor Vale estate" })).toBeVisible();
  await expect(page.getByText(/Fictional matter deleted/)).toBeVisible();
  await page.getByRole("button", { name: "Practice overview" }).click();
  await expect(page.getByText("11 of 11 matters")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Eleanor Vale estate" })).toBeVisible();
  await page.getByRole("button", { name: "Practice overview" }).click();
  await expect(page.getByText("11 of 11 matters")).toBeVisible();
  await page.getByRole("button", { name: "Reset synthetic data" }).click();
  await page.getByRole("button", { name: "Reset all fictional data" }).click();
  await page.getByRole("button", { name: "Practice overview" }).click();
  await expect(page.getByText("12 of 12 matters")).toBeVisible();
});
test("practice backup exports and imports validated fictional matters", async ({page}) => {
  const {readFile} = await import("node:fs/promises");
  await page.goto("/");
  await page.getByRole("button", { name: "Practice overview" }).click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export backup" }).click();
  const backup = await pending;
  expect(backup.suggestedFilename()).toBe("estatepilot-workspace-backup.json");
  const parsed = JSON.parse(await readFile((await backup.path())!, "utf8"));
  expect(parsed.version).toBe(1);
  expect(parsed.matters).toHaveLength(12);
  parsed.matters[0].title = "Backup restored estate";
  parsed.selected = parsed.matters[0].id;
  await page.locator('input[type="file"]').setInputFiles({name: "backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(parsed))});
  await expect(page.getByRole("status").filter({hasText: "Backup restored: 12 fictional matters"})).toBeVisible();
  await page.locator(".portfolio-row").filter({hasText: "Backup restored estate"}).getByRole("button", { name: "Open matter" }).click();
  await expect(page.getByRole("heading", { name: "Backup restored estate" })).toBeVisible();
  await page.getByRole("button", { name: "Practice overview" }).click();
  await page.locator('input[type="file"]').setInputFiles({name: "bad.json", mimeType: "application/json", buffer: Buffer.from("not a workspace")});
  await expect(page.getByRole("status").filter({hasText: "not a valid EstatePilot workspace"})).toBeVisible();
});
test("amount input allows partial typing, flags invalid values, and keeps exact pence", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Vale estate · accounts/ }).click();
  await page.getByRole("button", { name: "Ledger", exact: true }).click();
  const statement = page.getByLabel("Statement closing cash (GBP)");
  await statement.fill("10000.");
  await expect(page.getByText("Use a non-negative amount, up to two decimal places.")).toHaveCount(0);
  await statement.pressSequentially("50");
  await expect(page.getByText("-£0.50", { exact: true })).toBeVisible();
  await statement.fill("10000.555");
  await expect(page.getByText("Use a non-negative amount, up to two decimal places.")).toBeVisible();
  await expect(statement).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText(/Reconciliation unavailable until/)).toBeVisible();
  await statement.fill("10000");
  await expect(page.getByText("£0.00", { exact: true })).toBeVisible();
  await expect(page.getByText("Use a non-negative amount, up to two decimal places.")).toHaveCount(0);
  await expect(statement).toHaveAttribute("aria-invalid", "false");
});
test("new fictional matter dialog focuses the name field and supports Enter to create", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New fictional matter" }).click();
  const name = page.getByLabel("Fictional matter name");
  await expect(name).toBeFocused();
  await name.fill("Keyboard practice matter");
  await name.press("Enter");
  await expect(page.getByRole("heading", { name: "Keyboard practice matter" })).toBeVisible();
  await expect(page.getByText("New fictional matter created.")).toBeVisible();
});
test("portfolio and evidence dialog accessibility scan",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:"Practice overview"}).click();
  const scan=()=>new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  expect((await scan()).violations).toEqual([]);
  await page.getByRole("button",{name:"New fictional matter"}).click();
  expect((await scan()).violations).toEqual([]);
});

test("all five module visualisations fit mobile and desktop",async({page})=>{
  const samples=[["Mabel Rowan estate","Recorded financial position"],["Iris Fen · LP1F","Signing timeline"],["Nora Lake · will instructions","Residue instructions"],["Vale estate · accounts","Cash reconciliation"],["Rowan family trust","Recorded financial position"]];
  for(const size of [{width:1440,height:900},{width:390,height:844}]){
    await page.setViewportSize(size);
    await page.goto("/");
    for(const [name,heading] of samples){
      if(size.width<=680) await page.getByRole("button",{name:"Matters",exact:true}).click();
      await page.getByRole("button",{name:new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"))}).first().click();
      await expect(page.getByRole("heading",{name:heading})).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
  }
});
test("LPA signing and review, evidence register and ledger meet selected automated axe checks",async({page})=>{
  await page.goto("/");
  const scan=async()=>{const report=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(report.violations).toEqual([])};
  await page.getByRole("button",{name:/Iris Fen · LP1F/}).click();
  await page.getByRole("button",{name:"Signing checks"}).click();
  await scan();
  await page.getByRole("button",{name:/Review & approval/}).click();
  await scan();
  await page.getByRole("button",{name:"Evidence",exact:true}).click();
  await scan();
  await page.getByRole("button",{name:/Vale estate · accounts/}).click();
  await page.getByRole("button",{name:"Ledger",exact:true}).click();
  await scan();
});

test("matter register uses semantic headers, preserves filters and supports keyboard access", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button",{name:"Practice overview"}).click();
  const table=page.getByRole("table");
  await expect(table.getByRole("columnheader",{name:"Matter",exact:true})).toBeVisible();
  await expect(table.getByRole("columnheader",{name:"First outstanding finding"})).toBeVisible();
  await expect(table.getByRole("rowheader",{name:/Mabel Rowan estate/})).toBeVisible();
  const search=page.getByRole("textbox",{name:"Search portfolio"});
  await search.focus();
  await page.keyboard.type("Mabel");
  await expect(table.locator("tbody tr")).toHaveCount(1);
  const action=table.getByRole("button",{name:"Open matter"});
  await action.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading",{name:"Mabel Rowan estate"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"Review findings"})).toBeVisible();
});

test("responsive workspace and register remain contained at compact and tablet widths", async ({page})=>{
  for(const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    await page.goto("/");
    await expect(page.getByRole("heading",{name:"Mabel Rowan estate"})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(width<=960) await page.getByRole("button",{name:"Open navigation"}).click();
    await page.getByRole("button",{name:"Practice overview"}).click();
    await expect(page.getByRole("table")).toBeVisible();
    if(width<=680) expect(await page.locator(".portfolio-hero>div").evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(200);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.getByRole("button",{name:"New fictional matter"}).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("unknown amount stops reconciliation; undo restores the input and the arithmetic", async ({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:/Vale estate · accounts/}).click();
  await page.getByRole("button",{name:"Ledger",exact:true}).click();
  const opening=page.getByLabel("Opening cash (GBP)");
  await expect(opening).toHaveValue("0.00");
  await opening.fill("");
  await expect(page.getByText(/Reconciliation unavailable until/)).toBeVisible();
  await expect(page.getByText("Unknown",{exact:true})).not.toHaveCount(0);
  await page.getByRole("button",{name:"Undo edit"}).click();
  await expect(opening).toHaveValue("0.00");
  await expect(page.getByText("-£500.00",{exact:true})).toBeVisible();
});
test("printable draft reports download with real evidence and findings across all modules",async({page})=>{
  const {readFile}=await import("node:fs/promises");
  await page.goto("/");
  for(const [name,id,heading] of [
    ["Mabel Rowan estate","EP-003","Draft probate readiness pack"],
    ["Iris Fen · LP1F","EP-004","Draft LPA preflight report"],
    ["Nora Lake · will instructions","EP-005","Draft will instructions"],
    ["Vale estate · accounts","EP-006","Draft estate cash accounts"],
    ["Rowan family trust","EP-008","Draft trust administration register"]
  ]){
    await page.getByRole("button",{name:new RegExp(name)}).first().click();
    await page.getByRole("button",{name:/Review & approval/}).click();
    const pending=page.waitForEvent("download");
    await page.getByRole("button",{name:"Review report (.html)"}).click();
    const report=await pending;
    expect(report.suggestedFilename()).toBe(id+"-draft-report.html");
    const html=await readFile((await report.path())!,"utf8");
    for(const marker of [heading,"Fictional demonstration","Evidence register","Readiness findings"]) expect(html).toContain(marker);
  }
});
test("LPA donor witness conflict is actionable in signing records",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:/Iris Fen · LP1H/}).click();
  await page.getByRole("button",{name:"Signing checks"}).click();
  const record=page.locator(".record").filter({has:page.getByRole("heading",{name:/attorney · Lea Fen/i})});
  await record.getByLabel("Witness name").fill("Iris Fen");
  await page.getByRole("button",{name:/Review & approval/}).click();
  await expect(page.getByRole("heading",{name:"Attorney witness conflict"})).toBeVisible();
  await expect(page.getByRole("button",{name:"Record demo approval"})).toBeDisabled();
});
test("Wills and trusts overview and review pass selected automated accessibility tests", async({page})=>{
  await page.goto("/");
  for(const name of [/Nora Lake · will instructions/,/Rowan family trust/]){
    await page.getByRole("button",{name}).first().click();
    for(const tab of ["Overview","Review & approval"]){
      await page.getByRole("button",{name:new RegExp("^"+tab)}).click();
      const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
      expect(result.violations).toEqual([]);
    }
  }
});

test("will instructions generate a real editable Word document and matching HTML preview", async ({page},testInfo)=>{
  const {readFile}=await import("node:fs/promises");
  const {execFileSync}=await import("node:child_process");
  await page.goto("/");
  await page.getByRole("button",{name:/Nora Lake · will instructions/}).click();
  await page.getByRole("button",{name:"Instructions",exact:true}).click();
  await page.getByLabel("Other drafting instructions").fill("Confirm the fictional keepsake details.");
  await page.getByRole("button",{name:"Preview draft will"}).click();
  const preview=page.frameLocator('iframe[title="Draft will preview"]');
  await expect(preview.getByRole("heading",{name:"Last Will and Testament"})).toBeVisible();
  await page.screenshot({path:testInfo.outputPath("will-preview.png"),fullPage:true});
  await expect(preview.getByText("Other instructions: Confirm the fictional keepsake details.")).toBeVisible();
  const htmlDownload=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download HTML (.html)"}).click();
  const html=await htmlDownload;
  expect(html.suggestedFilename()).toBe("EP-005-draft-will.html");
  const contents=await readFile((await html.path())!,"utf8");
  expect(contents).toContain("<!doctype html>");
  expect(contents).toContain("Confirm the fictional keepsake details.");
  expect(contents).toContain("Last Will and Testament");
  const wordDownload=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download Word (.docx)"}).click();
  const word=await wordDownload;
  expect(word.suggestedFilename()).toBe("EP-005-draft-will.docx");
  const xml=execFileSync("unzip",["-p",(await word.path())!,"word/document.xml"],{encoding:"utf8"});
  expect(xml).toContain("Confirm the fictional keepsake details.");
  expect(xml).toContain("Last Will and Testament");
  await page.getByRole("button",{name:"Instructions and review"}).click();
  await expect(page.frameLocator('iframe[title="Draft will instructions preview"]').getByRole("heading",{name:"Draft will instructions"})).toBeVisible();
  await page.getByText("Other exports",{exact:true}).click();
  const dataDownload=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download JSON (.json)"}).click();
  const data=await dataDownload;
  expect(data.suggestedFilename()).toBe("EP-005-matter-data.json");
  expect(JSON.parse(await readFile((await data.path())!,"utf8")).matter.willInstructions.additional).toBe("Confirm the fictional keepsake details.");
});
test("each module has a document preview and an unambiguous HTML download", async({page})=>{
  await page.goto("/");
  for(const [name,id,heading] of [
    ["Mabel Rowan estate","EP-003","Draft probate readiness pack"],
    ["Iris Fen · LP1F","EP-004","Draft LPA preflight report"],
    ["Vale estate · accounts","EP-006","Draft estate cash accounts"],
    ["Rowan family trust","EP-008","Draft trust administration register"]
  ]){
    await page.getByRole("button",{name:new RegExp(name)}).first().click();
    await page.getByRole("button",{name:"Open documents"}).click();
    await expect(page.frameLocator("iframe").getByRole("heading",{name:heading})).toBeVisible();
    const pending=page.waitForEvent("download");
    await page.getByRole("button",{name:"Download HTML (.html)"}).click();
    expect((await pending).suggestedFilename()).toBe(id+"-draft-report.html");
  }
});
test("documents work at small viewport width with no document overflow",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.getByRole("button",{name:"Open navigation"}).click();
  await page.getByRole("button",{name:"Wills 2"}).click();
  await page.getByRole("button",{name:"Open documents"}).click();
  await expect(page.getByRole("button",{name:"Download HTML (.html)"})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
});

test("correcting the faulty LPA and recording the remaining checks enables manual review",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:/Iris Fen · LP1F/}).click();
  await page.getByRole("button",{name:"Signing checks"}).click();
  const cp=page.locator(".record").filter({has:page.getByRole("heading",{name:/certificate provider · Morgan Ash/i})});
  await cp.getByLabel("Signed date").fill("2026-11-05");
  const attorney=page.locator(".record").filter({has:page.getByRole("heading",{name:/^attorney · Lea Fen$/i})});
  await attorney.getByLabel("Witness name").fill("Casey Hart");
  await attorney.getByLabel("Witness address").fill("Example Lane");
  await page.getByRole("button",{name:"Overview",exact:true}).click();
  await page.getByLabel("Notification status").selectOption("not required");
  for(const name of [/Certificate provider and witnesses independently checked/,/Same original, applicable forms and all pages checked/]) await page.getByRole("checkbox",{name}).check();
  await page.getByRole("button",{name:"Signing checks"}).click();
  for(const name of [/Sections 5–8/,/Sections 9–11/,/Sections 12–15/]) await page.getByRole("checkbox",{name}).check();
  await page.getByRole("button",{name:/Review & approval/}).click();
  await page.getByLabel("Review rationale").fill("Fictional file reviewed and signing details checked.");
  await expect(page.getByRole("button",{name:"Record demo approval"})).toBeEnabled();
  await page.getByRole("button",{name:"Record demo approval"}).click();
  await expect(page.getByText("Demo practitioner approval recorded.")).toBeVisible();
});
test("will and estate accounts checks can be completed and then reopen after edits",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:/Nora Lake · will instructions/}).click();
  for(const check of await page.locator(".checklist input[type=checkbox]").all()) await check.check();
  await page.getByRole("button",{name:/Review & approval/}).click();
  await page.getByLabel("Review rationale").fill("Instructions and checks reviewed on sample file.");
  await expect(page.getByRole("button",{name:"Record demo approval"})).toBeEnabled();
  await page.getByRole("button",{name:"Record demo approval"}).click();
  await expect(page.getByText("Demo practitioner approval recorded.")).toBeVisible();
  await page.getByRole("button",{name:"Instructions",exact:true}).click();
  const other=page.getByLabel("Other drafting instructions");
  await other.fill("Changed instructions");
  await expect(other).toHaveValue("");
  await page.getByRole("button",{name:/Review & approval/}).click();
  await page.getByLabel("Review rationale").fill("Reopen to update instructions");
  await page.getByRole("button",{name:"Reopen for edits"}).click();
  await page.getByRole("button",{name:"Instructions",exact:true}).click();
  await other.fill("Changed instructions");
  await expect(other).toHaveValue("Changed instructions");
  await page.getByRole("button",{name:/Review & approval/}).click();
  await expect(page.getByText("Superseded")).toBeVisible();
  await expect(page.getByRole("button",{name:"Record demo approval"})).toBeDisabled();
  await page.getByRole("button",{name:/Vale estate · accounts/}).click();
  await page.getByRole("button",{name:"Ledger",exact:true}).click();
  await page.getByLabel("Statement closing cash (GBP)").fill("10000");
  await page.getByRole("button",{name:"Overview",exact:true}).click();
  await page.getByRole("checkbox",{name:/Debts, tax and reserves reviewed/}).check();
  await page.getByRole("button",{name:/Review & approval/}).click();
  await page.getByLabel("Review rationale").fill("Sample balance reconciled.");
  await expect(page.getByRole("button",{name:"Record demo approval"})).toBeEnabled();
});

test("v0.7 workspace tools support key dates, imports, chasers, activity, global search and duplication",async({page})=>{
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"Mabel Rowan estate"})).toBeVisible();
  await page.getByRole("button",{name:"Evidence",exact:true}).click();
  const expected=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Expected evidence"})});
  await expect(expected).toBeVisible();
  await expect(expected.getByText("Missing").first()).toBeVisible();
  await page.getByRole("button",{name:"Overview",exact:true}).click();
  await page.getByRole("button",{name:"Add key date"}).click();
  const added=page.locator(".key-date").last();
  await added.getByLabel("Key date",{exact:true}).fill("Fictional limitation date");
  await added.getByLabel("Due date").fill("2020-01-01");
  await expect(added.getByText(/Overdue by \d+ days?/)).toBeVisible();
  await page.getByLabel("Filter matters by status").selectOption("overdue");
  await expect(page.getByRole("button",{name:/Mabel Rowan estate/})).toBeVisible();
  await page.getByLabel("Filter matters by status").selectOption("all");
  await page.getByRole("button",{name:"Inventory",exact:true}).click();
  await page.locator('input[type="file"]').setInputFiles({name:"assets.csv",mimeType:"text/csv",buffer:Buffer.from("Description,Holder,Type,Ownership,Share %,Value GBP,Valuation date,Evidence ID\nFictional imported brooch,Family (fictional),Asset,sole,,100.00,2026-12-01,\n")});
  await expect(page.getByRole("dialog",{name:"Asset import"})).toBeVisible();
  await expect(page.getByText("1 record(s) added in a new revision.")).toBeVisible();
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Fictional imported brooch"})).toBeVisible();
  await page.getByRole("button",{name:/Chaser letters/}).click();
  await expect(page.getByRole("dialog",{name:"Chaser letters"})).toBeVisible();
  await expect(page.locator(".letter-preview pre")).toContainText("CHASER LETTERS");
  const chasers=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download letters (.txt)"}).click();
  expect((await chasers).suggestedFilename()).toBe("EP-003-chaser-letters.txt");
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await page.getByRole("button",{name:"Activity",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Activity log"})).toBeVisible();
  await expect(page.locator(".activity-entry").first()).toContainText("Revision");
  await expect(page.locator(".activity-entry").first().locator(".change-list")).toContainText("Assets & liabilities");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog",{name:"Search workspace"})).toBeVisible();
  await page.getByLabel("Search all matters and records").fill("Harbour at Dusk");
  await page.locator(".search-result").filter({hasText:"Harbour at Dusk"}).first().click();
  await expect(page.getByRole("heading",{name:"Nora Lake · will instructions"})).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".record.highlight-record")).toBeVisible();
  await page.getByRole("button",{name:"Duplicate matter"}).click();
  await expect(page.getByRole("dialog",{name:"Duplicate fictional matter"})).toBeVisible();
  await page.getByLabel("New matter name").fill("Lake copy (fictional)");
  await page.getByRole("button",{name:"Create duplicate"}).click();
  await expect(page.getByRole("heading",{name:"Lake copy (fictional)"})).toBeVisible();
  await expect(page.getByText(/Fictional matter duplicated as EP-013/)).toBeVisible();
  await page.getByRole("button",{name:/Vale estate · accounts/}).click();
  await page.getByRole("button",{name:"Ledger",exact:true}).click();
  await page.locator('input[type="file"]').setInputFiles({name:"ledger.csv",mimeType:"text/csv",buffer:Buffer.from("Description,Type,Date,Amount GBP,Evidence,Account,Beneficiary\nFictional refund,receipt,2026-12-01,10.00,,,\n")});
  await expect(page.getByRole("dialog",{name:"Ledger import"})).toBeVisible();
  await expect(page.getByText("1 record(s) added in a new revision.")).toBeVisible();
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Fictional refund"})).toBeVisible();
});

test("v0.7 module editors capture probate, LPA, wills, accounts and trust records",async({page})=>{
  await page.goto("/");
  await page.getByLabel("Grant route (recorded)").selectOption("letters of administration with will annexed");
  await page.getByLabel("Grant date (recorded)").fill("2026-12-15");
  await page.getByRole("button",{name:"Inventory",exact:true}).click();
  const property=page.locator(".record").filter({has:page.getByRole("heading",{name:"Family property"})});
  await property.getByLabel("Ownership share % (optional)").fill("50");
  await property.getByRole("button",{name:"Add valuation entry"}).click();
  const valuation=property.locator(".subrecord").last();
  await valuation.getByLabel("Valuation entry date").fill("2026-12-20");
  await valuation.getByLabel("Valuation entry amount (GBP)").fill("500000");
  await valuation.getByLabel("Valuation entry note").fill("Fictional updated estimate");
  await expect(valuation.getByLabel("Valuation entry amount (GBP)")).toHaveValue("500000");
  await page.getByRole("button",{name:"Add distribution"}).click();
  await page.getByLabel("Distribution beneficiary").fill("Fictional residuary beneficiary");
  await page.getByLabel("Entitlement or basis").fill("Residuary share for review");
  await expect(page.getByRole("heading",{name:"Fictional residuary beneficiary"})).toBeVisible();
  await page.getByRole("button",{name:/Iris Fen · LP1F/}).click();
  await page.getByLabel("Form version").fill("LP1F v3 (fictional)");
  await page.getByLabel("Attorney appointment method").selectOption("jointly and severally");
  await page.getByLabel("Continuation sheets").fill("2");
  await page.getByRole("button",{name:"Signing checks"}).click();
  for(const heading of ["Appointment sheet","LP3 notification log","Registration timeline"]) await expect(page.getByRole("heading",{name:heading})).toBeVisible();
  await expect(page.getByText("Witness prompt:").first()).toBeVisible();
  await expect(page.getByText(/Step 3 · Registration submission/)).toBeVisible();
  await page.getByRole("button",{name:"Add applicant"}).click();
  await page.getByRole("button",{name:"Add LP3 entry"}).click();
  await page.getByLabel("LP3 recipient").fill("Fictional person to notify");
  await page.getByLabel("LP3 method").fill("Email");
  await expect(page.getByRole("heading",{name:"Fictional person to notify"})).toBeVisible();
  await page.getByRole("button",{name:/Nora Lake · will instructions/}).click();
  await page.getByRole("button",{name:"Instructions",exact:true}).click();
  await page.getByLabel("Will search and earlier wills").fill("Searched fictional register; none found.");
  await page.getByLabel("Capacity and knowledge notes").fill("Fictional note for practitioner review.");
  const giftsPanel=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Gifts",exact:true})});
  await giftsPanel.getByRole("button",{name:"Add gift"}).click();
  const gift=giftsPanel.locator("article.record").last();
  await gift.getByLabel("Gift type").selectOption("trust");
  await gift.getByLabel("Condition or trust wording").fill("Held for grandchildren until age 25");
  await gift.getByLabel("Substitute beneficiary").fill("Fictional charity");
  await expect(gift.getByRole("heading",{name:"Trust gift"})).toBeVisible();
  const clauses=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Clause library",exact:true})});
  await clauses.getByRole("button",{name:"Add clause to instructions"}).first().click();
  await expect(page.getByLabel("Other drafting instructions")).toHaveValue(/Revocation of earlier wills/);
  await page.getByLabel("Execution date (recorded)").fill("2026-12-20");
  await page.getByLabel("Witness 1 name").fill("Fictional Witness One");
  await page.getByLabel("Witness 2 name").fill("Fictional Witness Two");
  await page.getByRole("button",{name:/Vale estate · accounts/}).click();
  await page.getByRole("button",{name:"Ledger",exact:true}).click();
  const ledgerPanel=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Estate accounts ledger",exact:true})});
  await ledgerPanel.getByRole("button",{name:"Add transaction"}).click();
  const tx=ledgerPanel.locator("article.record").last();
  await tx.getByLabel("Description").fill("Fictional interest");
  await tx.getByLabel("Category").selectOption("income");
  await tx.getByLabel("Amount (GBP)").fill("12.50");
  await tx.getByLabel("Transaction date").fill("2026-12-01");
  await tx.getByLabel("Account (optional)").fill("Client account");
  await expect(tx.getByLabel("Account (optional)")).toHaveValue("Client account");
  await page.getByLabel("Reserve held (GBP)").fill("1000");
  await expect(page.getByText(/Computed cash above recorded reserve/)).toBeVisible();
  await page.getByRole("button",{name:"Add balance entry"}).click();
  const balance=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Balance history"})}).locator("article.record").last();
  await balance.getByLabel("Balance entry date").fill("2026-11-30");
  await balance.getByLabel("Balance entry amount (GBP)").fill("10000");
  await balance.getByLabel("Balance entry note").fill("Fictional interim balance");
  const statements=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Beneficiary statements"})});
  await expect(statements.getByRole("heading",{name:"Amelia Vale and Rowan Vale (fictional)"})).toBeVisible();
  const statementDownload=page.waitForEvent("download");
  await statements.getByRole("button",{name:"Download statement (.txt)"}).click();
  expect((await statementDownload).suggestedFilename()).toBe("EP-006-beneficiary-1-statement.txt");
  await page.getByRole("button",{name:/Rowan family trust/}).click();
  await page.getByRole("button",{name:"Trust assets"}).click();
  for(const heading of ["Trust terms and beneficiaries","Trust registration (TRS)","Trustee events"]) await expect(page.getByRole("heading",{name:heading,exact:true})).toBeVisible();
  await page.getByLabel("Trust terms (recorded)").fill("Fictional discretionary trust terms.");
  await page.getByLabel("Beneficiary classes (recorded)").fill("Fictional grandchildren and their issue.");
  await page.getByLabel("TRS status (recorded)").selectOption("registered");
  await page.getByLabel("TRS reference").fill("Fictional TRS-123");
  await page.getByLabel("Next trust review date").fill("2027-06-30");
  await page.getByRole("button",{name:"Add trustee event"}).click();
  const trustEvent=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Trustee events",exact:true})}).locator("article.record").last();
  await trustEvent.getByLabel("Trustee name").fill("Fictional New Trustee");
  await trustEvent.getByRole("combobox",{name:"Trustee event",exact:true}).selectOption("retired");
  await trustEvent.getByLabel("Trustee event date").fill("2026-12-10");
  await expect(trustEvent.getByRole("heading",{name:"Fictional New Trustee"})).toBeVisible();
});

test("v0.7 assist offers offline letters, clear review labels, audit lines and save to notes",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:"Assist",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Offline letter templates"})).toBeVisible();
  await page.getByLabel("Letter template").selectOption("documents");
  await page.getByRole("button",{name:"Generate letter"}).click();
  await expect(page.locator(".letter-preview pre")).toContainText("DOCUMENT REQUEST");
  const letter=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download letter (.txt)"}).click();
  expect((await letter).suggestedFilename()).toBe("EP-003-documents-letter.txt");
  const assistance=page.locator(".panel").filter({has:page.getByRole("heading",{name:"Evidence-linked assistance"})});
  await expect(assistance.getByText("Confirmed source extract").first()).toBeVisible();
  await expect(assistance.locator(".audit-line").first()).toContainText("Evidence audit:");
  await assistance.getByRole("button",{name:"Save to notes"}).first().click();
  await expect(page.getByText("Suggestion and evidence audit line saved to matter notes.")).toBeVisible();
  await page.getByRole("button",{name:"Overview",exact:true}).click();
  await expect(page.getByLabel("Matter notes (fictional only)")).toHaveValue(/\[Saved suggestion/);
  await expect(page.getByLabel("Matter notes (fictional only)")).toHaveValue(/Evidence audit:/);
});

test("v0.7 module panels, assist, activity and search pass selected automated accessibility checks",async({page})=>{
  await page.goto("/");
  const scan=async()=>{const report=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(report.violations).toEqual([]);};
  for(const [matter,tab] of [
    [/Mabel Rowan estate/,"Overview"],[/Mabel Rowan estate/,"Inventory"],[/Mabel Rowan estate/,"Assist"],[/Mabel Rowan estate/,"Activity"],
    [/Iris Fen · LP1F/,"Signing checks"],[/Nora Lake · will instructions/,"Instructions"],[/Vale estate · accounts/,"Ledger"],[/Rowan family trust/,"Trust assets"],
  ] as const){
    await page.getByRole("button",{name:matter}).first().click();
    await page.getByRole("button",{name:tab,exact:true}).click();
    await scan();
  }
  await page.keyboard.press("Control+k");
  await page.getByLabel("Search all matters and records").fill("Harbour");
  await scan();
});

test("v0.8 practice pack and assurance views render, verify hashes and pass selected accessibility checks",async({page})=>{
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"Mabel Rowan estate"})).toBeVisible();
  await page.getByRole("button",{name:"Practice pack",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Practice pack"})).toBeVisible();
  await expect(page.locator(".pack-table tbody tr").first()).toBeVisible();
  await page.locator(".pack-view .document-switch button",{hasText:/\sForms\s*$/}).click();
  await expect(page.locator(".pack-card h3").filter({hasText:"PA1P ·"}).first()).toBeVisible();
  await page.locator(".pack-view .document-switch button",{hasText:"Authorities"}).click();
  await expect(page.locator(".pack-card").first()).toBeVisible();
  await page.locator(".pack-view .document-switch button",{hasText:"Workflow"}).click();
  await expect(page.locator(".pack-stage").first()).toBeVisible();
  await page.getByRole("button",{name:"Assurance",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Assurance"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"LEAN operating standard"})).toBeVisible();
  await expect(page.getByText(/Hash check passed/)).toBeVisible();
  await expect(page.getByRole("heading",{name:"Suggested deadlines"})).toBeVisible();
  const scan=async()=>{const report=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(report.violations).toEqual([]);};
  await scan();
  await page.getByRole("button",{name:"Practice pack",exact:true}).click();
  await scan();
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button",{name:"Practice pack",exact:true}).click();
  await page.waitForTimeout(150);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
