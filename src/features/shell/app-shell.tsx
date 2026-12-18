import { cookies } from "next/headers";
import { Suspense } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { sidebarOpenFrom } from "@/components/ui/sidebar-state";
import type { Area, StaffUser } from "@/features/access/area";
import { requireArea } from "@/features/access/session";
import { BottomNav } from "@/features/shell/bottom-nav";
import { RouteSkeleton } from "@/features/shell/route-skeleton";
import { ShellMain } from "@/features/shell/shell-main";
import { AppSidebar } from "@/features/shell/sidebar";
import { TopBar } from "@/features/shell/top-bar";
import { withDatabase } from "@/features/shell/with-database";

/**
 * Bar heights the shell publishes to everything inside it: `--app-bar-height` for anything
 * sticky under the top bar (`sticky top-(--app-bar-height)`), `--bottom-nav-height` for
 * anything fixed above the tab bar (`bottom-(--bottom-nav-height)`, 0 from md). They include
 * the iOS safe-area insets and are inherited, so portaled popups don't see them.
 */
const SHELL_VARS =
	"[--app-bar-height:calc(var(--bar-height)+env(safe-area-inset-top))] [--bottom-nav-height:calc(var(--bar-height)+env(safe-area-inset-bottom))] md:[--app-bar-height:var(--bar-height)] md:[--bottom-nav-height:0px]";

/**
 * The signed-in chrome around every staff screen. The area's chrome prerenders with the route
 * skeleton; the signed-in staff member and the screen stream in once `requireArea` has let
 * them through, and staff from the other area (or with a session that has ended) are redirected.
 */
export function AppShell({ area, children }: { area: Area; children: React.ReactNode }) {
	return (
		<Suspense
			fallback={
				<ShellFrame area={area} user={null} sidebarOpen>
					<RouteSkeleton />
				</ShellFrame>
			}
		>
			<SignedInShell area={area}>{children}</SignedInShell>
		</Suspense>
	);
}

function SignedInShell({ area, children }: { area: Area; children: React.ReactNode }) {
	return withDatabase(requireArea(area), async (user) => (
		<ShellFrame area={area} user={user} sidebarOpen={sidebarOpenFrom(await cookies())}>
			{children}
		</ShellFrame>
	));
}

/**
 * Admins get the sidebar from md; managers keep the top bar with inline tabs. `user` is null
 * while the session is still being read, and the account controls show placeholders.
 */
function ShellFrame({
	area,
	user,
	sidebarOpen,
	children,
}: {
	area: Area;
	user: StaffUser | null;
	sidebarOpen: boolean;
	children: React.ReactNode;
}) {
	if (area !== "admin") {
		return (
			<div className={`page-texture page-texture-centered flex min-h-svh flex-col ${SHELL_VARS}`}>
				<TopBar area={area} user={user} layout="tabs" />
				<ShellMain centered>{children}</ShellMain>
				<BottomNav area={area} user={user} />
			</div>
		);
	}

	return (
		<SidebarProvider defaultOpen={sidebarOpen} className={SHELL_VARS}>
			<AppSidebar area={area} user={user} />
			<SidebarInset className="page-texture min-w-0">
				<TopBar area={area} user={user} layout="sidebar" />
				<ShellMain centered={false}>{children}</ShellMain>
			</SidebarInset>
			<BottomNav area={area} user={user} />
		</SidebarProvider>
	);
}
