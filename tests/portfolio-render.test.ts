import { it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const queries = vi.hoisted(() => ({ record: vi.fn(), assets: vi.fn() }));
vi.mock("@/features/portfolio/queries", () => ({ getPublishedCase: queries.record, getPublicAssets: queries.assets }));
import PublicCase, { generateMetadata } from "@/app/(public)/work/[slug]/page";

it("renders a decision trail and escapes user text without exposing unknown sections", async () => {
  queries.record.mockResolvedValue({ id: "case", slug: "test", title: "A decision", kind: "case_study", summary: "A summary", sections: { problem: "<script>alert(1)</script>", decision: "Choose a path", notes: "PRIVATE_SENTINEL" } });
  queries.assets.mockResolvedValue([]);
  const html = renderToStaticMarkup(await PublicCase({ params: Promise.resolve({ slug: "test" }) }));
  expect(html).toContain('aria-label="Decision trail"');
  expect(html).toContain('href="#problem"');
  expect(html).toContain("&lt;script&gt;");
  expect(html).not.toContain("<script>alert");
  expect(html).not.toContain("PRIVATE_SENTINEL");
  expect(html).toContain("No public attachments");
  expect(await generateMetadata({ params: Promise.resolve({ slug: "test" }) })).toMatchObject({ title: "A decision", description: "A summary" });
});

it("renders a friendly outage without leaking internal errors", async () => {
  queries.record.mockRejectedValue(new Error("INTERNAL_SENTINEL"));
  const html = renderToStaticMarkup(await PublicCase({ params: Promise.resolve({ slug: "test" }) }));
  expect(html).toContain("A short pause on the trail");
  expect(html).not.toContain("INTERNAL_SENTINEL");
});
