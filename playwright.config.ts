import { defineConfig } from "@playwright/test";
export default defineConfig({testDir:"./tests/e2e",use:{baseURL:"http://localhost:3000",browserName:"chromium"},webServer:{command:"npm.cmd run start",url:"http://localhost:3000",reuseExistingServer:false,timeout:120000},workers:1});
