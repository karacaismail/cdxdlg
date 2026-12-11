import {test,expect} from "@playwright/test";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {start,setAxis,metrics} from "./test-helpers.mjs";
const target=pathToFileURL(resolve(import.meta.dirname,"../form.html")).href;
test("announcements distinguish the context selection and reset from completion",async({page})=>{
  await page.goto(target);
  await page.locator('[data-eligibility="true"]').click();
  await expect(page.locator("#announcement")).toContainText("Bağlam seçimini");
  await expect(page.locator("#announcement")).not.toContainText("sorular bitti");
  await page.locator('[data-frame="real"]').click();
  await page.locator("#reset").click();await page.locator("#confirm-reset").click();
  await expect(page.locator("#announcement")).toContainText("giriş sorusunu");
  await expect(page.locator("#announcement")).not.toContainText("sorular bitti");
});
test("v2 answers automatically advance and revising evidence refreshes the result",async({page})=>{
  await page.goto(target);
  await page.locator('[data-eligibility="true"]').click();
  await page.locator('[data-frame="real"]').click();
  await expect(page.locator("#question")).toHaveAttribute("data-item","giveAuthority.1");
  await page.locator('#question [data-rating="4"]').click();
  await expect(page.locator("#question")).toHaveAttribute("data-item","receiveAuthority.1");
  await page.locator('[data-topic="giveAuthority"] summary').first().click();
  await expect(page.locator('[data-edit="giveAuthority.1"]')).toHaveAccessibleName(/^Değiştir/);
  await expect(page.locator('[data-edit="giveAuthority.2"]')).toHaveAccessibleName(/^Yanıtla/);
  for(const id of ["giveAuthority.2","giveAuthority.3"]) {
    await page.locator(`[data-edit="${id}"]`).click();
    await page.locator('#question [data-rating="4"]').click();
  }
  await expect(page.locator('[data-role="Dominant"]')).toBeVisible();
  await page.locator('[data-edit="giveAuthority.1"]').click();
  await page.locator('#question [data-rating="0"]').click();
  await expect(page.locator('[data-role="Dominant"]')).toHaveCount(0);
  await expect(page.locator('[data-topic="giveAuthority"]')).toContainText("Bağlama göre değişiyor");
});
test("fantasy and real profiles are separate and preserve each other's answers",async({page})=>{
  await page.goto(target);
  await page.locator('[data-eligibility="true"]').click();
  await page.locator('[data-frame="real"]').click();
  await page.locator('#question [data-rating="4"]').click();
  await page.locator('[data-frame="fantasy"]').click();
  await expect(page.locator("#question")).toHaveAttribute("data-item","giveAuthority.1");
  await page.locator('#question [data-rating="0"]').click();
  await page.locator('[data-frame="real"]').click();
  await expect(page.locator("#question")).toHaveAttribute("data-item","receiveAuthority.1");
  await expect(page.locator('[data-topic="giveAuthority"]')).toContainText("4 · Çok");
});

test("editor close and clear actions are visually separated at 320 pixels",async({page})=>{
  await page.goto(target);
  await page.locator('[data-eligibility="true"]').click();
  await page.locator('[data-frame="real"]').click();
  await page.locator('#question [data-rating="4"]').click();
  await page.locator('[data-topic="giveAuthority"] summary').first().click();
  await page.locator('[data-edit="giveAuthority.1"]').click();
  const gap=await page.locator('#question .text-button').evaluateAll(els=>{
    const a=els[0].getBoundingClientRect(),b=els[1].getBoundingClientRect();
    return Math.abs(a.top-b.top)<1 ? b.left-a.right : b.top-a.bottom;
  });
  expect(gap).toBeGreaterThan(0);
});

test("context explanation preserves divergent ratings and the open topic",async({page})=>{
  await page.goto(target);await start(page);await setAxis(page,"giveAuthority");
  await page.locator('[data-edit="giveAuthority.3"]').click();
  await page.locator('#question [data-rating="0"]').click();
  const topic=page.locator('[data-topic="giveAuthority"]');
  await page.locator('#clarify-giveAuthority-scenario').click();
  await expect(page.locator('#clarify-giveAuthority-scenario')).toHaveAttribute("aria-pressed","true");
  expect(await topic.evaluate(el=>el.open)).toBeTruthy();
  await expect(topic.locator('.history-answer')).toHaveText(["4 · Çok","4 · Çok","0 · Hiç"]);
  await expect(topic).toContainText("Bağlama göre değişiyor");
  await expect(page.locator('[data-role="Dominant"]')).toHaveCount(0);
});

test("combination approval opens Switch and evidence edits remove approval and adopted identity",async({page})=>{
  await page.goto(target);await start(page);
  await setAxis(page,"giveAuthority");await setAxis(page,"receiveAuthority");
  await expect(page.locator('[data-role="Switch"]')).toHaveCount(0);
  await page.locator('[data-key="combined"] summary').click();
  const group=page.getByRole('group',{name:'Switch birleşim onayı'});
  await group.getByRole('button',{name:'Evet',exact:true}).click();
  await expect(page.locator('[data-role="Switch"]')).toBeVisible();
  await page.locator('[data-role="Switch"] [data-identity="adopt"]').click();
  await expect(page.locator('#adopted')).toContainText('Switch');
  await page.locator('[data-edit="receiveAuthority.1"]').click();
  await page.locator('#question [data-rating="0"]').click();
  await expect(page.locator('[data-role="Switch"]')).toHaveCount(0);
  await expect(page.locator('#adopted')).not.toContainText('Switch');
  await expect(group.getByRole('button',{name:'Evet',exact:true})).toHaveAttribute('aria-pressed','false');
  await expect(group.getByRole('button',{name:'Evet',exact:true})).toBeDisabled();
});

test("optional motives preserve scores, progression, focus and frame-specific choices", async ({page}) => {
  await page.goto(target); await start(page); await setAxis(page, "giveAuthority");
  const card = page.locator('[data-role="Dominant"]');
  const question = await page.locator("#question").getAttribute("data-item");
  await card.locator('[data-motives] summary').click();
  const relief = card.locator('[data-motive="relief"]');
  const close = card.locator('[data-motive="closeness"]');
  await relief.focus();
  await page.keyboard.press("Space");
  await expect(relief).toBeFocused();
  await expect(relief).toHaveAttribute("aria-pressed", "true");
  await close.click();
  await expect(close).toHaveAttribute("aria-pressed", "true");
  await expect(relief).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#question")).toHaveAttribute("data-item", question);
  await expect(page.locator("#adopted")).toContainText("Henüz bir rol adı seçmediniz");
  await expect(page.locator("#announcement")).toContainText("nedenleri güncellendi");
  await page.locator('[data-frame="fantasy"]').click();
  await setAxis(page, "giveAuthority");
  if (!(await card.locator('[data-motives]').evaluate(e => e.open))) await card.locator('[data-motives] summary').click();
  await expect(relief).toHaveAttribute("aria-pressed", "false");
  await page.locator('[data-frame="real"]').click();
  if (!(await card.locator('[data-motives]').evaluate(e => e.open))) await card.locator('[data-motives] summary').click();
  await expect(relief).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-edit="giveAuthority.1"]').click();
  await page.locator('#question [data-rating="0"]').click();
  await expect(card).toHaveCount(0);
  await page.locator('[data-edit="giveAuthority.1"]').click();
  await page.locator('#question [data-rating="4"]').click();
  await card.locator('[data-motives] summary').click();
  await expect(relief).toHaveAttribute("aria-pressed", "false");
  await expect(close).toHaveAttribute("aria-pressed", "false");
});
test("reciprocal ownership needs confirmation and remains readable at 320 pixels", async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto(target); await start(page);
  await setAxis(page,"giveAuthority"); await setAxis(page,"ownership");
  const card = page.locator('[data-role="Master / Owner"]');
  await expect(card).toHaveCount(0);
  await page.locator('[data-key="combined"] summary').click();
  await page.getByRole("group",{name:"Master / Owner birleşim onayı"}).getByRole("button",{name:"Evet",exact:true}).click();
  await expect(card).toBeVisible();
  await card.locator('[data-motives] summary').click();
  await card.locator('[data-motive="partnerPower"]').click();
  await expect(card.locator('[data-motive="partnerPower"]')).toHaveAttribute("aria-pressed","true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  expect(await card.evaluate(e => Math.min(...[...e.querySelectorAll("p,button,summary")].map(x => parseFloat(getComputedStyle(x).fontSize))))).toBeGreaterThanOrEqual(14);
  for (const [width,height] of [[320,800],[360,800],[375,812],[390,844],[844,390],[768,1024],[1440,900]]) {
    await page.setViewportSize({width,height});
    expect(await metrics(page)).toEqual({overflow:false,small:[]});
    await expect(card.locator('[data-motive="partnerPower"]')).toHaveAttribute("aria-pressed","true");
    await expect(card.locator('[data-motives]')).toHaveAttribute("open","");
    if (width === 320 || width === 1440) {
      await card.screenshot({path:resolve(import.meta.dirname, "../evidence", "v3-"+test.info().project.name+"-"+width+"-ownership.png")});
    }
  }
  await page.setViewportSize({width:320,height:800});
  for (const size of [12,32]) {
    const sheet = await page.addStyleTag({content:`html{font-size:${size}px}`});
    expect(await metrics(page)).toEqual({overflow:false,small:[]});
    await expect(card.locator('[data-motive="partnerPower"]')).toHaveAttribute("aria-pressed","true");
    await expect(card.locator('[data-motives]')).toHaveAttribute("open","");
    await sheet.evaluate(el=>el.remove());
  }
  await page.locator('[data-edit="ownership.1"]').click();
  await page.locator('#question [data-rating="0"]').click();
  await expect(card).toHaveCount(0);
});
