import { test, expect } from "@playwright/test";
test("public page and keyboard navigation",async({page})=>{
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("/");await expect(page.getByRole("heading",{name:/Good thinking/})).toBeVisible();
 await page.keyboard.press("Tab");await expect(page.getByRole("link",{name:"Skip to content"})).toBeFocused();
 await page.getByRole("link",{name:"Owner sign in"}).click();await expect(page.getByLabel("Email address")).toBeVisible();expect(errors).toEqual([]);
});
test("signed-out and forged-session access is refused",async({page,context})=>{
 await page.goto("/app");await expect(page).toHaveURL(/\/login$/);
 await context.addCookies([{name:"sb-ieekagyniohhhmndfcff-auth-token",value:"forged-session",domain:"localhost",path:"/"}]);
 await page.goto("/app");await expect(page).toHaveURL(/\/login$/);await expect(page.getByText("Your workspace is ready.")).toHaveCount(0);
});
test("login rejects cross-origin and malformed submissions",async({request})=>{
 const cross=await request.post("/login/session",{headers:{origin:"https://evil.example"},form:{email:"test@example.com",password:"no"},maxRedirects:0});expect(cross.status()).toBe(403);
 const invalid=await request.post("/login/session",{headers:{origin:"http://localhost:3100"},form:{email:"invalid",password:""},maxRedirects:0});expect(invalid.status()).toBe(303);expect(invalid.headers().location).toContain("error=invalid");
});
test("case list and editor require owner authentication",async({page})=>{
 for(const path of ["/app/cases","/app/cases/11111111-1111-4111-8111-111111111111"]){
  await page.goto(path);await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading",{name:"Shape the story."})).toHaveCount(0);
 }
});
test("360px and reduced-motion layout",async({page})=>{
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:"reduce"});
 for(const path of ["/","/login","/login?error=access"]){
 await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 }
 await expect(page.getByRole("alert").filter({hasText:"only available to its owner"})).toBeVisible();
 await page.screenshot({path:"test-results/login-mobile.png",fullPage:true});
 await page.setViewportSize({width:1440,height:1000});await page.goto("/");await page.screenshot({path:"test-results/home-desktop.png",fullPage:true});
});
