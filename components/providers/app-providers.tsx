"use client";

import { AuthProvider } from "@/components/providers/auth-provider";
import { NativeAppProvider } from "@/components/providers/native-app-provider";
import { ReviewNotificationsProvider } from "@/components/providers/review-notifications-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ReviewNotificationsProvider>
        <NativeAppProvider>{children}</NativeAppProvider>
      </ReviewNotificationsProvider>
    </AuthProvider>
  );
}
