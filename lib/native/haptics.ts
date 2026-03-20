import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

export { ImpactStyle };

export async function runImpact(style: ImpactStyle) {
  if (!Capacitor.isPluginAvailable("Haptics")) {
    return;
  }

  try {
    await Haptics.impact({ style });
  } catch {
    // Ignore plugin failures so web preview stays smooth.
  }
}

