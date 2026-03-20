"use client";

import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Keyboard, KeyboardResize } from "@capacitor/keyboard";
import { StatusBar, Style } from "@capacitor/status-bar";
import { useEffect, useRef } from "react";
import { useReviewNotifications } from "@/components/providers/review-notifications-provider";

type ListenerHandle = {
  remove: () => Promise<void>;
};

export function NativeAppProvider({ children }: { children: React.ReactNode }) {
  const { syncNotifications } = useReviewNotifications();
  const syncNotificationsRef = useRef(syncNotifications);

  useEffect(() => {
    syncNotificationsRef.current = syncNotifications;
  }, [syncNotifications]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    let disposed = false;
    const listeners: ListenerHandle[] = [];

    function registerListener(handle: ListenerHandle | null) {
      if (!handle) {
        return;
      }

      if (disposed) {
        void handle.remove().catch(() => undefined);
        return;
      }

      listeners.push(handle);
    }

    async function configureNativeShell() {
      if (Capacitor.isPluginAvailable("StatusBar")) {
        await StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
        await StatusBar.setOverlaysWebView({ overlay: true }).catch(() => undefined);
        await StatusBar.show().catch(() => undefined);
      }

      if (Capacitor.isPluginAvailable("Keyboard")) {
        await Keyboard.setResizeMode({ mode: KeyboardResize.Body }).catch(() => undefined);

        registerListener(
          await Keyboard.addListener("keyboardDidShow", () => {
            document.body.classList.add("keyboard-open");
          }).catch(() => null)
        );

        registerListener(
          await Keyboard.addListener("keyboardDidHide", () => {
            document.body.classList.remove("keyboard-open");
          }).catch(() => null)
        );
      }

      if (Capacitor.isPluginAvailable("App")) {
        registerListener(
          await App.addListener("appStateChange", ({ isActive }) => {
            if (!isActive) {
              return;
            }

            document.body.classList.remove("keyboard-open");
            void syncNotificationsRef.current();
          }).catch(() => null)
        );
      }
    }

    void configureNativeShell();

    return () => {
      disposed = true;
      document.body.classList.remove("keyboard-open");

      for (const listener of listeners) {
        void listener.remove().catch(() => undefined);
      }
    };
  }, []);

  return children;
}
