import { test,expect } from "@playwright/test";
import { readFileSync,readdirSync } from "node:fs";
test("jobs and interviews require authentication",async({page})=>{for(const path of ["/app/jobs","/app/interviews"]){await page.goto(path);await expect(page).toHaveURL(/\/login$/);}});
test("interactive fixtures: stage menu, drag and drop, failures, practice and mobile",async({page})=>{
 const styles=readdirSync(".next/static/chunks").filter(f=>f.endsWith(".css")).map(f=>readFileSync(`.next/static/chunks/${f}`,"utf8")).join("\n");
 await page.setContent(`<style>${styles}</style><div id="root"></div>`);await page.addScriptTag({path:"test-results/phase5-interactive.js"});
 await page.getByRole("button",{name:/Search & go/}).click();await expect(page.getByRole("dialog")).toBeVisible();await page.getByRole("combobox",{name:"Search your workspace"}).fill("Discovery");await expect(page.getByRole("option",{name:"Discovery study"})).toBeVisible();await page.keyboard.press("Escape");await expect(page.getByRole("dialog")).toHaveCount(0);await page.getByLabel("Move Example Company to").selectOption("applied");await page.getByRole("button",{name:"Move",exact:true}).click();
 const applied=page.getByRole("region",{name:"Applied stage",exact:true});await expect(applied.getByRole("heading",{name:"Example Company"})).toBeVisible();
 await applied.locator(".job-card").dragTo(page.getByRole("region",{name:"Interview stage",exact:true}),{sourcePosition:{x:10,y:10}});
 await expect(page.getByRole("status").filter({hasText:"Example Company moved to Interview."})).toBeVisible();
 const interview=page.getByRole("region",{name:"Interview stage",exact:true});await expect(interview.getByRole("heading",{name:"Example Company"})).toBeVisible();
 await page.evaluate(()=>{Object.assign(window,{fixtureFail:true});});await page.getByLabel("Move Example Company to").selectOption("offer");await page.getByRole("button",{name:"Move",exact:true}).click();await expect(page.getByRole("status").filter({hasText:"Save failed"})).toBeVisible();await expect(interview.getByRole("heading",{name:"Example Company"})).toBeVisible();
 await expect(page.getByText("SAVED ANSWER SENTINEL",{exact:true})).toHaveCount(0);await page.getByRole("button",{name:"Reveal saved answer"}).click();await expect(page.getByText("SAVED ANSWER SENTINEL",{exact:true})).toBeVisible();
 await page.getByLabel("Your practice answer").fill("My revised answer");await page.getByRole("combobox",{name:/Confidence/}).selectOption("5");await page.getByRole("button",{name:"Save practice & confidence"}).click();await expect(page.getByLabel("Your practice answer")).toHaveValue("My revised answer");
 await page.evaluate(()=>{Object.assign(window,{fixtureFail:false});});await page.getByRole("button",{name:"Save practice & confidence"}).click();await expect(page.getByRole("status").filter({hasText:/^Saved\.$/})).toBeVisible();await expect(page.getByRole("heading",{name:"How would you improve discovery?"})).toBeVisible();await expect(page.locator(".saved-answer")).toBeVisible();
 await page.getByRole("button",{name:"Next question"}).click();await expect(page.getByRole("heading",{name:"How would you choose a market?"})).toBeVisible();await expect(page.getByLabel("Your practice answer")).toHaveValue("");
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:"reduce"});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByLabel("Move Example Company to").focus();await expect(page.getByLabel("Move Example Company to")).toBeFocused();await page.screenshot({path:"test-results/phase5-mobile.png",fullPage:true});
});


test("application deletion supports cancel, failure and confirmed success",async({page})=>{
 await page.setContent('<div id="root"></div>');await page.addScriptTag({path:"test-results/phase5-interactive.js"});
 const remove=page.getByRole("button",{name:"Delete application for Example Company"});
 page.once("dialog",dialog=>dialog.dismiss());await remove.click();
 await expect(remove).toBeVisible();expect(await page.evaluate(()=>Reflect.get(window,"fixtureCalls").length)).toBe(0);
 await page.evaluate(()=>{Object.assign(window,{fixtureFail:true});});
 page.once("dialog",dialog=>dialog.accept());await remove.click();
 await expect(page.getByRole("status").filter({hasText:"Delete failed"})).toBeVisible();await expect(remove).toBeVisible();
 await page.evaluate(()=>{Object.assign(window,{fixtureFail:false});});
 page.once("dialog",dialog=>dialog.accept());await remove.focus();await remove.press("Enter");
 await expect(remove).toHaveCount(0);await expect(page.getByRole("status").filter({hasText:"Example Company application deleted."})).toBeVisible();
 await expect(page.getByText("No applications yet. Add an opportunity below to begin.")).toBeVisible();
});
