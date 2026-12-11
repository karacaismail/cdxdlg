export async function start(page, frame="real") {
  await page.locator('[data-eligibility="true"]').click();
  await page.locator(`[data-frame="${frame}"]`).click();
}
export async function setAxis(page, id, value=4) {
  const topic=page.locator(`[data-topic="${id}"]`);
  if(!await topic.evaluate(el=>el.open)) await topic.locator("summary").first().click();
  for(let n=1;n<=3;n++) {
    await page.locator(`[data-edit="${id}.${n}"]`).click();
    await page.locator(`#question [data-rating="${value}"]`).click();
  }
}
export async function metrics(page) {
  return page.evaluate(()=>({
    overflow: document.documentElement.scrollWidth>innerWidth,
    small:[...document.querySelectorAll("body *")].filter(el=>
      el.getClientRects().length && [...el.childNodes].some(n=>n.nodeType===Node.TEXT_NODE && n.textContent.trim()) &&
      parseFloat(getComputedStyle(el).fontSize)<14).map(el=>el.tagName)
  }));
}
