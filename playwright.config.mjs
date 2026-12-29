// Pruebas de la app en un navegador: npm run pruebas. Con CARPETA=dist, sobre la versión compilada. Usa el Chrome instalado, o el de CHROME_PATH.
import { defineConfig } from "@playwright/test";

const { CHROME_PATH, CI } = process.env, PORT = 4173;
export default defineConfig({
  testDir: "pruebas",
  fullyParallel: true,
  retries: CI ? 1 : 0,
  timeout: 40000,
  reporter: CI ? [["github"], ["list"]] : "list",
  webServer: { command: "node pruebas/servidor.mjs " + PORT, port: PORT, reuseExistingServer: !CI },
  use: {
    baseURL: "http://127.0.0.1:" + PORT + "/",
    // Un Galaxy A55
    viewport: { width: 384, height: 832 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    locale: "es", timezoneId: "America/Sao_Paulo", serviceWorkers: "block",
    screenshot: "only-on-failure", trace: "retain-on-failure",
    ...(CHROME_PATH ? { launchOptions: { executablePath: CHROME_PATH } } : { channel: "chrome" })
  }
});
