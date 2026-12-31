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
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(
    page.getByRole("button", { name: "Record demo approval" }),
  ).toBeDisabled();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export draft" }).click();
  expect((await download).suggestedFilename()).toBe("EP-003-draft-matter.json");
});
test("testate approval invalidated by edit", async ({ page }) => {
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
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page
    .getByLabel("Matter notes (fictional only)")
    .fill("Changed synthetic detail");
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(page.getByText("Superseded")).toBeVisible();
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
  await page.getByRole("button", { name: "Wills 1" }).click();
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
  await expect(page.getByRole("heading",{name:"Readiness findings"})).toBeVisible();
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
test("portfolio and evidence dialog accessibility scan", async({page})=>{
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
  await expect(page.getByRole("heading",{name:"Readiness findings"})).toBeVisible();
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
    await page.getByRole("button",{name:"Draft report (HTML)"}).click();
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
