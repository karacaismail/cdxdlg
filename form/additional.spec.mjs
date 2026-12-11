import {test,expect} from "@playwright/test";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {start,setAxis,metrics} from "./test-helpers.mjs";
const target=pathToFileURL(resolve(import.meta.dirname,"../form.html")).href;
test("touch, rotation and reset preserve or clear the intended profiles",async({browser})=>{
  const context=await browser.newContext({viewport:{width:320,height:740},hasTouch:true,isMobile:true});
  const page=await context.newPage();await page.goto(target);
  await page.locator('[data-eligibility="true"]').tap();
  await page.locator('[data-frame="real"]').tap();
  await page.locator('#question [data-rating="4"]').tap();
  await page.setViewportSize({width:740,height:320});
  await expect(page.locator("#question")).toHaveAttribute("data-item","receiveAuthority.1");
  await expect(page.locator("html")).toHaveAttribute("data-keyboard","false");
  await page.locator("#reset").tap();await page.locator("#confirm-reset").tap();
  await expect(page.locator('[data-eligibility="true"]')).toBeVisible();
  await expect(page.locator("[data-topic]")).toHaveCount(0);await context.close();
});
test("breakpoints and user font preferences preserve open editors and role names",async({page})=>{
  await page.goto(target);await start(page);await setAxis(page,"receiveAuthority");
  await page.locator('[data-edit="receiveAuthority.1"]').click();
  for(const width of [367,368,369,895,896,897]) {
    await page.setViewportSize({width,height:800});
    expect(await metrics(page)).toEqual({overflow:false,small:[]});
    await expect(page.locator("#question")).toHaveAttribute("data-editing","true");
  }
  await page.setViewportSize({width:320,height:740});
  for(const size of [12,32]) {
    const sheet=await page.addStyleTag({content:`html{font-size:${size}px}`});
    expect(await metrics(page)).toEqual({overflow:false,small:[]});
    if(size===32) {
      const label=page.locator('[data-role="Submissive"] .primary-scroll');
      const overflowing=await label.evaluate(el=>el.scrollWidth>el.clientWidth);
      await expect(label).toHaveAttribute("tabindex",overflowing ? "0" : "-1");
      // A narrower embedding must retain keyboard access without shrinking text.
      const constraint=await page.addStyleTag({content:".primary-scroll{max-width:180px}"});
      await expect(label).toHaveAttribute("tabindex","0");await label.focus();
      await page.keyboard.press("ArrowRight");await expect.poll(()=>label.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
      await page.keyboard.press("ArrowLeft");await expect.poll(()=>label.evaluate(el=>el.scrollLeft)).toBe(0);
      await constraint.evaluate(el=>el.remove());
    }
    await sheet.evaluate(el=>el.remove());
  }
});
test("stable omissions can be reopened in full mode",async({page})=>{
  await page.goto(target);await start(page);
  for(let n=0;n<38;n++) await page.locator('#question [data-rating="2"]').click();
  await expect(page.locator("#question-title")).toHaveText("Bu turdaki sorular bitti");
  await page.locator(".method summary").click();await page.locator("#question-mode").click();
  await expect(page.locator("#question")).toHaveAttribute("data-item","giveAuthority.3");
  await expect(page.locator('[data-role]')).toHaveCount(0);
});
