import { test,expect } from "@playwright/test";
import { readFileSync,readdirSync } from "node:fs";
test("skills route refuses signed-out access",async({page})=>{
 await page.goto("/app/skills");await expect(page).toHaveURL(/\/login$/);
});
// Static output of the real Server Components with isolated fixtures. This verifies layout
// and native keyboard controls, not authentication, hydration or database writes.
test("growth fixture layouts fit 360px and details work by keyboard",async({page})=>{
 const files=readdirSync(".next/static/chunks").filter(f=>f.endsWith(".css"));
 const styles=files.map(f=>readFileSync(`.next/static/chunks/${f}`,"utf8")).join("\n");
 await page.emulateMedia({reducedMotion:"reduce"});
 for(const name of ["skills","today"]){
  const html=readFileSync(`test-results/${name}-fixture.html`,"utf8");
  await page.setViewportSize({width:360,height:800});
  await page.setContent(`<style>${styles}</style><div class="page">${html}</div>`);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(name==="skills"){
   const add=page.locator("summary").filter({hasText:/^Add a skill$/});await add.focus();await page.keyboard.press("Enter");await expect(page.getByRole("button",{name:"Create skill"})).toBeVisible();
   await page.getByRole("link",{name:"Use the detailed skill list"}).click();
  }
  await page.screenshot({path:`test-results/${name}-mobile.png`,fullPage:true});
  await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:`test-results/${name}-desktop.png`,fullPage:true});
 }
});
