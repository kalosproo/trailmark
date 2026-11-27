import { defineConfig } from "@playwright/test";
const port=process.env.PLAYWRIGHT_PORT??"3300";
export default defineConfig({testDir:"./tests/e2e",outputDir:"test-results/browser",use:{baseURL:`http://localhost:${port}`,browserName:"chromium"},webServer:{command:`npm.cmd run start -- --port ${port}`,url:`http://localhost:${port}`,reuseExistingServer:false,timeout:120000},workers:1});
