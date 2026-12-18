import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

import { type Area, LOGIN_PATH } from "@/features/access/area";
import { REVALIDATE_ENDPOINT } from "@/features/insights/revalidate-request";
import {
	accountLinksFor,
	activeTabHref,
	moreLinksFor,
	pageMetadata,
	routeInfo,
	sectionViews,
	sidebarFor,
	tabsFor,
} from "@/features/shell/routes";

const APP = join(__dirname, "..", "..", "app");
const nextConfig = (await import("../../../next.config")).default;

/** Sections whose screens carry a segmented switch between their views. */
const SWITCHED_SECTIONS = { admin: ["catalog", "insights"], manager: ["catalog"] } as const;

/** Every page file under an area and its URL, with route groups like `(sell)` dropped. */
function pages(area: Area): { url: string; file: string }[] {
	const root = join(APP, area);
	const found: { url: string; file: string }[] = [];
	const walk = (dir: string) => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const path = join(dir, entry.name);
			if (entry.isDirectory()) walk(path);
			else if (entry.name === "page.tsx") {
				const segments = relative(root, dir)
					.split(sep)
					.filter((segment) => segment && !segment.startsWith("("));
				found.push({ url: ["", area, ...segments].join("/"), file: path });
			}
		}
	};
	walk(root);
	return found.sort((a, b) => a.url.localeCompare(b.url));
}

function pageUrls(area: Area): string[] {
	return pages(area).map((page) => page.url);
}

describe.each(["admin", "manager"] as const)("the %s route map", (area) => {
	it("links only to the area's pages", () => {
		const linked = [
			...sidebarFor(area).flatMap((item) => [item, ...item.items]),
			...moreLinksFor(area),
			...accountLinksFor(area),
		].map((link) => link.href);
		for (const href of linked) expect(pageUrls(area)).toContain(href);
	});

	it("reaches every page from the tab bar, a section's views, the More sheet or the account menu", () => {
		const reachable = new Set([
			...tabsFor(area).map((tab) => tab.href),
			...SWITCHED_SECTIONS[area].flatMap((id) => sectionViews(area, id).map((view) => view.href)),
			...moreLinksFor(area).map((link) => link.href),
			...accountLinksFor(area).map((link) => link.href),
		]);
		for (const url of pageUrls(area)) expect(reachable).toContain(url);
	});

	it("names and describes every screen but the Sell home in the map", () => {
		for (const url of pageUrls(area)) {
			const info = routeInfo(url);
			if (info.home) continue;
			expect(info.crumbs.length, url).toBeGreaterThan(0);
			expect(info.description, url).toBeTruthy();
		}
	});

	it("asks for each page's metadata by the page's own URL", () => {
		for (const { url, file } of pages(area)) {
			const asked = readFileSync(file, "utf8").match(/pageMetadata\("([^"]+)"\)/)?.[1];
			if (asked !== undefined) expect(asked, file).toBe(url);
		}
	});
});

describe("the active tab", () => {
	it("is the section's tab on its own screen and on every one of its views", () => {
		expect(activeTabHref("manager", "/manager")).toBe("/manager");
		expect(activeTabHref("manager", "/manager/combos")).toBe("/manager/desserts");
		expect(activeTabHref("admin", "/admin/analytics")).toBe("/admin/dashboard");
	});

	it("is More on screens no tab names", () => {
		expect(activeTabHref("admin", "/admin/settings/upi")).toBe("more");
		expect(activeTabHref("manager", "/manager/settings")).toBe("more");
	});
});

describe("route info", () => {
	it("lets deeper paths and trailing slashes inherit from their page", () => {
		expect(routeInfo("/admin/settings/managers/123")).toMatchObject({ title: "Managers" });
		expect(activeTabHref("admin", "/admin/orders/")).toBe("/admin/orders");
	});

	it("gives a hub's sub-pages a way back, and a section's views the section's title", () => {
		expect(routeInfo("/admin/settings/upi")).toMatchObject({
			title: "UPI accounts",
			back: { href: "/admin/settings", label: "Settings" },
		});
		expect(routeInfo("/manager/combos").title).toBe("Catalog");
		expect(routeInfo("/manager/combos").back).toBeUndefined();
	});

	it("treats only the area home as home", () => {
		expect(routeInfo("/manager").home).toBe(true);
		expect(routeInfo("/manager/orders").home).toBe(false);
	});
});

describe("page metadata", () => {
	it("titles a screen by its trail and describes it like its settings row", () => {
		expect(pageMetadata("/admin/settings/upi")).toEqual({
			title: "Settings › UPI accounts",
			description: "Payment handles shown at checkout",
		});
		expect(pageMetadata("/admin/analytics").title).toBe("Insights › Month");
		expect(pageMetadata("/manager/orders").title).toBe("Orders");
	});
});

describe("paths named outside the route map", () => {
	it("lead to the pages and routes that serve them", async () => {
		expect(existsSync(join(APP, LOGIN_PATH, "page.tsx")), LOGIN_PATH).toBe(true);
		expect(existsSync(join(APP, REVALIDATE_ENDPOINT, "route.ts")), REVALIDATE_ENDPOINT).toBe(true);
		for (const { destination } of (await nextConfig.redirects?.()) ?? []) {
			expect(pageUrls("admin"), destination).toContain(destination);
		}
	});
});
