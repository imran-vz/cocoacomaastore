import { RedirectType, redirect } from "next/navigation";
import { homeOf, LOGIN_PATH } from "@/features/access/area";
import { getStaffUser } from "@/features/access/session";
import { withDatabase } from "@/features/shell/with-database";

// Blocks on purpose: the page has no UI to prerender. It only sends signed-in staff to their
// area's home, which needs their role from the session (signed-out visitors never get here: proxy.ts).
export const instant = false;

export default function RootPage() {
	return withDatabase(getStaffUser(), (user) => redirect(user ? homeOf(user.area) : LOGIN_PATH, RedirectType.replace));
}
