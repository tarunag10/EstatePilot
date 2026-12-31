import { defineConfig, devices } from "@playwright/test";

// Default project is Chromium. Select others with PLAYWRIGHT_PROJECTS, for example
// PLAYWRIGHT_PROJECTS=chromium,firefox,webkit or PLAYWRIGHT_PROJECTS=all.
// Install the selected browsers first with: npx playwright install firefox webkit
const allProjects = [
  { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  { name: "webkit", use: { ...devices["Desktop Safari"] } },
];
const selected = (process.env.PLAYWRIGHT_PROJECTS ?? "chromium")
  .split(",")
  .map((name) => name.trim())
  .filter(Boolean);
const chosen = selected.includes("all")
  ? allProjects
  : allProjects.filter((project) => selected.includes(project.name));
const projects = (chosen.length ? chosen : allProjects.filter((project) => project.name === "chromium")).map(
  (project) =>
    project.name === "chromium" && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? {
          ...project,
          use: {
            ...project.use,
            launchOptions: {
              executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
              args: ["--no-sandbox", "--disable-dev-shm-usage"],
            },
          },
        }
      : project,
);

export default defineConfig({
  testDir: "./tests/browser",
  use: {
    baseURL: "http://127.0.0.1:3000",
    headless: true,
    locale: "en-GB",
  },
  webServer: {
    command: "python3 -m http.server 3000 --bind 127.0.0.1 --directory out",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
  projects,
  reporter: "list",
  timeout: 30000,
});
