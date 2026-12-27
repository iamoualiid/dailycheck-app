import { NAV_ITEMS, SECONDARY_ITEMS } from "@/components/nav-items";
import { NavLinks } from "@/components/nav-links";
import { SignOutButton } from "@/components/sign-out-button";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
      <aside className="hidden border-r border-line bg-surface p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <p className="mb-6 px-3 pt-2 text-xl font-bold font-stretch-semi-condensed">DailyCheck</p>
        <nav aria-label="Main">
          <NavLinks items={NAV_ITEMS} variant="sidebar" />
        </nav>
        <div className="mt-auto">
          <nav aria-label="More">
            <NavLinks items={SECONDARY_ITEMS} variant="sidebar" />
          </nav>
          <SignOutButton />
        </div>
      </aside>

      <main className="mx-auto w-full max-w-5xl px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-tabbar lg:px-10 lg:py-10">
        {children}
        <div className="mt-6 flex flex-wrap items-center justify-center lg:hidden">
          <nav aria-label="More">
            <NavLinks items={SECONDARY_ITEMS} variant="footer" />
          </nav>
          <SignOutButton />
        </div>
      </main>

      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-canvas/85 backdrop-blur-md lg:hidden"
      >
        <NavLinks items={NAV_ITEMS} variant="tabs" />
      </nav>
    </div>
  );
}
