import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SearchAutocomplete } from "@/components/search/search-autocomplete";
import { publicApi } from "@/lib/api/client";

const push = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/api/client", () => ({
  publicApi: { autocomplete: vi.fn() },
}));

beforeEach(() => {
  vi.useFakeTimers();
  push.mockReset();
  vi.mocked(publicApi.autocomplete)
    .mockReset()
    .mockResolvedValue([
      { kind: "work", label: "Sơn mài di sản", slug: "son-mai-di-san" },
      { kind: "category", label: "Sơn mài", slug: "son-mai" },
    ]);
});

afterEach(() => vi.useRealTimers());

describe("SearchAutocomplete", () => {
  it.each(["success", "failure"])(
    "ignores a late %s after a newer suggestion is visible",
    async (outcome) => {
      const first =
        Promise.withResolvers<
          Awaited<ReturnType<typeof publicApi.autocomplete>>
        >();
      vi.mocked(publicApi.autocomplete).mockReturnValueOnce(first.promise);
      render(<SearchAutocomplete />);
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "gốm" } });
      await act(() => vi.advanceTimersByTimeAsync(250));
      fireEvent.change(input, { target: { value: "sơn" } });
      await act(() => vi.advanceTimersByTimeAsync(250));
      await act(async () => {
        if (outcome === "success")
          first.resolve([{ kind: "work", label: "Gốm cũ", slug: "gom" }]);
        else first.reject(new Error("late"));
      });
      expect(screen.getByText("Sơn mài di sản")).toBeTruthy();
      expect(screen.queryByText("Gốm cũ")).toBeNull();
    },
  );

  it("clears the old selection and does not submit a suggestion during Vietnamese composition", async () => {
    render(<SearchAutocomplete />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "sơn" } });
    await act(() => vi.advanceTimersByTimeAsync(250));
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "go" } });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    await act(() => vi.advanceTimersByTimeAsync(400));
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByRole("option")).toBeNull();
    expect(publicApi.autocomplete).toHaveBeenCalledTimes(1);
    fireEvent.compositionEnd(input, { target: { value: "gốm" } });
    await act(() => vi.advanceTimersByTimeAsync(250));
    expect(publicApi.autocomplete).toHaveBeenLastCalledWith(
      "gốm",
      expect.any(AbortSignal),
    );
  });

  it("cannot activate a previous option after editing or closing the list", async () => {
    render(<SearchAutocomplete />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "sơn" } });
    await act(() => vi.advanceTimersByTimeAsync(250));
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.change(input, { target: { value: "tranh" } });
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });
  it("debounces requests and ignores queries shorter than two characters", async () => {
    render(<SearchAutocomplete />);
    const input = screen.getByRole("combobox", { name: "Tìm đề cử" });

    fireEvent.change(input, { target: { value: "s" } });
    await act(() => vi.advanceTimersByTimeAsync(300));
    expect(publicApi.autocomplete).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "sơn" } });
    await act(() => vi.advanceTimersByTimeAsync(249));
    expect(publicApi.autocomplete).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(publicApi.autocomplete).toHaveBeenCalledTimes(1);
  });

  it("exposes an ARIA listbox and supports keyboard selection", async () => {
    render(<SearchAutocomplete />);
    const input = screen.getByRole("combobox", { name: "Tìm đề cử" });

    fireEvent.change(input, { target: { value: "sơn" } });
    await act(() => vi.advanceTimersByTimeAsync(250));
    expect(screen.getByRole("listbox")).toBeTruthy();
    expect(input.getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/works/son-mai-di-san");
  });
});
