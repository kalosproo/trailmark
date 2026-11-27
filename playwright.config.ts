import { defineConfig } from "@playwright/test";
export default defineConfig({testDir:"./tests/e2e",use:{baseURL:"http://localhost:3100",browserName:"chromium"},webServer:{command:"npm.cmd run start -- --port 3100",url:"http://localhost:3100",reuseExistingServer:false,timeout:120000},workers:1});
