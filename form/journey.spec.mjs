import {test,expect} from "@playwright/test";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {start,metrics} from "./test-helpers.mjs";
const target=pathToFileURL(resolve(import.meta.dirname,"../form.html")).href;
test("journey progresses without extra clicks and keeps uncertain answers equally welcome", async({page})=>{
  await page.goto(target);await start(page);
  await expect(page.locator("#journey-meter")).toHaveAttribute("aria-valuenow","0");
  await page.locator('#question [data-rating="unsure"]').click();
  await expect(page.locator("#question")).toHaveAttribute("data-item","receiveAuthority.1");
  await expect(page.locator("#journey-meter")).toHaveAttribute("aria-valuenow","1");
  await page.locator('#journey summary').click();
  await expect(page.locator('[data-milestone="first"]')).toHaveAttribute("data-earned","true");
  await page.locator('[data-topic="giveAuthority"] > summary').click();
  await page.locator('[data-edit="giveAuthority.1"]').click();
  await page.locator('#question [data-rating="0"]').click();
  await expect(page.locator("#journey-meter")).toHaveAttribute("aria-valuenow","1");
  await expect(page.locator('#journey details')).toHaveAttribute("open","");
  await expect(page.locator('[data-role]')).toHaveCount(0);
  await page.locator('[data-frame="fantasy"]').click();
  await expect(page.locator("#journey-meter")).toHaveAttribute("aria-valuenow","0");
  await page.locator('[data-frame="real"]').click();
  await expect(page.locator("#journey-meter")).toHaveAttribute("aria-valuenow","1");
});
test("DDLG journal stays readable with milestones, zoom, rotation and keyboard", async({page})=>{
  await page.goto(target);await start(page);
  await page.locator('#question [data-rating="skip"]').click();
  const summary=page.locator('#journey summary');
  await summary.focus();await page.keyboard.press("Tab");await page.keyboard.press("Shift+Tab");
  await expect(summary).toBeFocused();await summary.press("Enter");
  await expect(page.locator("#journey details")).toHaveAttribute("open","");
  const focus=await summary.evaluate(el=>({outline:getComputedStyle(el).outlineStyle,decoration:getComputedStyle(el).textDecorationLine}));
  expect(focus.outline).toBe("none");expect(focus.decoration).toContain("underline");
  for(const [width,height] of [[320,740],[360,800],[375,812],[390,844],[844,390],[768,1024],[1440,900]]) {
    await page.setViewportSize({width,height});expect(await metrics(page)).toEqual({overflow:false,small:[]});
    if(width===320||width===1440) await page.locator("#journey").screenshot({path:resolve(import.meta.dirname,"../evidence",`v4-${test.info().project.name}-${width}-journey.png`)});
  }
  await page.setViewportSize({width:320,height:740});
  for(const size of [12,32]) {
    const sheet=await page.addStyleTag({content:`html{font-size:${size}px}`});
    expect(await metrics(page)).toEqual({overflow:false,small:[]});
    await expect(page.locator("#journey-meter")).toHaveAttribute("aria-valuenow","1");
    await sheet.evaluate(el=>el.remove());
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  expect(await page.locator(".journey-fill").evaluate(el=>getComputedStyle(el).transitionDuration)).toBe("0s");
});
test("all uncertain answers finish the journal without assigning an identity",async({page})=>{
  await page.goto(target);await start(page);
  for(let n=0;n<57;n++) await page.locator('#question [data-rating="unsure"]').click();
  await expect(page.locator("#journey-meter")).toHaveAttribute("aria-valuenow","57");
  await expect(page.locator("#journey-note")).toContainText("Yanıt turunuz tamamlandı");
  await page.locator("#journey summary").click();
  await expect(page.locator('[data-milestone="review"]')).toHaveAttribute("data-earned","true");
  await expect(page.locator('[data-role]')).toHaveCount(0);
  await expect(page.locator("#adopted")).toContainText("Henüz bir rol adı seçmediniz");
  await page.locator("#reset").click();await page.locator("#confirm-reset").click();
  await expect(page.locator("#journey")).toHaveCount(0);
});
