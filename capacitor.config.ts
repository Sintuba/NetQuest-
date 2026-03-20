import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.netquest.plus",
  appName: "NetQuest+",
  webDir: "out",
  server: {
    androidScheme: "https"
  }
};

export default config;
