import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { OpenSourceContributions } from "./OpenSourceContributions";

afterEach(() => vi.unstubAllGlobals());

test("replaces the saved list with the README fetched on mount", async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response("<!-- PRS:START -->\n- [Open] [#12](https://github.com/example/engine/pull/12) fix: new contribution in `example/engine`\n<!-- PRS:END -->"));
  vi.stubGlobal("fetch", fetcher);
  render(<OpenSourceContributions />);
  const link = await screen.findByRole("link", { name: /fix: new contribution/ });
  expect(link).toHaveAttribute("href", "https://github.com/example/engine/pull/12");
  expect(screen.getByRole("status")).toHaveTextContent("Updated from my GitHub README");
  expect(fetcher).toHaveBeenCalledWith(expect.stringMatching(/README\.md\?refresh=\d+$/), expect.objectContaining({ cache: "no-store", signal: expect.any(AbortSignal) }));
});

test("keeps saved contributions when the README cannot be read", async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response("source unavailable", { status: 503 }));
  vi.stubGlobal("fetch", fetcher);
  render(<OpenSourceContributions />);
  await waitFor(() => expect(fetcher).toHaveBeenCalledOnce());
  expect(screen.getByRole("status")).toHaveTextContent("Saved contributions");
  expect(screen.getByRole("link", { name: /airbnb\/skipper/ })).toBeInTheDocument();
});
