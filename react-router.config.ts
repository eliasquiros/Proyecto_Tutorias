import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src/frontend",
  ssr: true,
  future: {
    // Necesario para el plugin de Cloudflare
    v8_viteEnvironmentApi: true,
  },
} satisfies Config;
