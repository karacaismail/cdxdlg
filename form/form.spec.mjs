import {test,expect} from "@playwright/test";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {start,setAxis,metrics} from "./test-helpers.mjs";
const target=pathToFileURL(resolve(import.meta.dirname,"../form.html")).href;
test.beforeEach(async({page})=>{await page.goto(target);});
test("supported roles and adopted identity remain separate, and edits clear stale choices",async({page})=>{
  await start(page);await setAxis(page,"giveAuthority");await setAxis(page,"giveAction");
  await expect(page.locator('[data-role="Dominant"]')).toBeVisible();
  await expect(page.locator('[data-role="Top"]')).toBeVisible();
  await page.locator('[data-role="Dominant"] [data-identity="adopt"]').click();
  await expect(page.locator("#adopted")).toContainText("Dominant");
  await expect(page.locator('[data-role="Top"]')).toBeVisible();
  await page.locator('[data-edit="giveAuthority.1"]').click();
  await page.locator('#question [data-rating="0"]').click();
  await expect(page.locator("#adopted")).not.toContainText("Dominant");
  await expect(page.locator('[data-role="Dominant"]')).toHaveCount(0);
  await expect(page.getByRole("button",{name:"İleri",exact:true})).toHaveCount(0);
});
test("unknown answers terminate with evidence gaps and never invent a persona",async({page})=>{
  await start(page);
  for(let n=0;n<57;n++) await page.locator('#question [data-rating="unsure"]').click();
  await expect(page.locator("#question-title")).toHaveText("Bu turdaki sorular bitti");
  await expect(page.locator("[data-role]")).toHaveCount(0);
  await expect(page.locator("#announcement")).toContainText("Eksik verileri");
  await page.locator("#withdraw").click();
  await expect(page.locator("[data-topic]")).toHaveCount(0);
  await expect(page.locator("#announcement")).toContainText("İki bağlamdaki yanıtlar silindi");
});
test("keyboard has a visible non-surrounding focus and editor Escape restores focus",async({page})=>{
  await page.keyboard.press("Tab");
  await expect(page.locator("html")).toHaveAttribute("data-keyboard","true");
  const style=await page.locator(":focus").evaluate(el=>({
    outline:getComputedStyle(el).outlineStyle,decoration:getComputedStyle(el).textDecorationLine}));
  expect(style.outline).toBe("none");expect(style.decoration).toContain("underline");
  await page.keyboard.press("Enter");
  await expect(page.locator("#question-title")).toBeFocused();
  await page.locator('[data-frame="real"]').click();
  await page.locator('[data-topic="giveAuthority"] summary').first().click();
  await page.locator('[data-edit="giveAuthority.1"]').click();
  await expect(page.locator("#cancel-edit")).toHaveAccessibleName("Düzenlemeyi kapat");
  await expect(page.locator("html")).toHaveAttribute("data-keyboard","false");
  await page.keyboard.press("Tab");await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-edit="giveAuthority.1"]')).toBeFocused();
  await expect(page.locator("#question[data-editing]")).toHaveCount(0);
});
test("motion is symmetric and reduced-motion removes both transitions",async({page})=>{
  const control=page.locator('[data-eligibility="true"]');
  const style=()=>control.evaluate(el=>({duration:getComputedStyle(el).transitionDuration,
    easing:getComputedStyle(el).transitionTimingFunction,width:el.getBoundingClientRect().width}));
  const before=await style();expect(before.duration.split(",").every(v=>parseFloat(v)>0)).toBeTruthy();
  expect(before.easing).toContain("cubic-bezier(0.65, 0, 0.35, 1)");
  await control.hover();expect((await style()).width).toBe(before.width);
  await page.mouse.move(0,0);expect((await style()).duration).toBe(before.duration);
  await page.emulateMedia({reducedMotion:"reduce"});
  expect((await style()).duration.split(",").every(v=>parseFloat(v)===0)).toBeTruthy();
});
test("forced colors has only the keyboard outline exception",async({page})=>{
  await page.emulateMedia({forcedColors:"active"});await page.keyboard.press("Tab");
  expect(await page.locator(":focus").evaluate(el=>getComputedStyle(el).outlineWidth)).toBe("2px");
  await page.locator('[data-eligibility="true"]').click();
  expect(await page.locator("#question-title").evaluate(el=>getComputedStyle(el).outlineStyle)).toBe("none");
});
for(const [width,height] of [[320,740],[360,800],[375,812],[390,844],[844,390],[768,1024],[1440,900]]) {
  test(`layout with a role and open editor stays readable at ${width}x${height}`,async({page})=>{
    await page.setViewportSize({width,height});
    await start(page);await setAxis(page,"receiveAuthority");
    await page.locator('[data-edit="receiveAuthority.1"]').click();
    expect(await metrics(page)).toEqual({overflow:false,small:[]});
    await page.screenshot({path:`evidence/v3-${test.info().project.name}-${width}-result.png`,fullPage:true});
    await page.setViewportSize({width:height,height:width});
    await expect(page.locator("#question")).toHaveAttribute("data-editing","true");
    await expect(page.locator('[data-role="Submissive"]')).toBeVisible();
    expect((await metrics(page)).overflow).toBeFalsy();
  });
}
test("offline form sends no HTTP, stores no answers and reload clears state",async({page})=>{
  const requests=[];page.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.reload();await start(page);await setAxis(page,"receiveRope");
  expect(requests).toEqual([]);
  expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length])).toEqual([0,0]);
  await page.reload();await expect(page.locator('[data-eligibility="true"]')).toBeVisible();
  await expect(page.locator('[data-role]')).toHaveCount(0);
});
