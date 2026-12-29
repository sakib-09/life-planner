import { Suspense } from "react";
import { RefreshOnFocus } from "@/components/RefreshOnFocus";
import { TabBar, TabBarView } from "@/components/TabBar";

// Layout for the signed-in screens: page content plus the bottom tab bar.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto min-h-dvh max-w-xl pb-28">
      {children}
      <Suspense fallback={<TabBarView active={null} />}>
        <TabBar />
      </Suspense>
      <RefreshOnFocus />
    </div>
  );
}
