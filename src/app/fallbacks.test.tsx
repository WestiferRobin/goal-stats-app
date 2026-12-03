import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ErrorBoundary from "./error";
import Loading from "./loading";

afterEach(cleanup);

it("announces application-wide loading in one main landmark", () => {
  render(<Loading />);
  expect(screen.getAllByRole("main")).toHaveLength(1);
  expect(screen.getByRole("status").textContent).toBe("Loading GoalStats…");
  expect(screen.queryByRole("button")).toBeNull();
});

it.each([new Error("private service-token detail"), { secret: "private service-token detail" }])(
  "shows a safe application-wide error without rendering the thrown value",
  (error) => {
    render(<ErrorBoundary error={error} retry={vi.fn()} />);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("GoalStats could not display this page");
    expect(screen.getByRole("alert").textContent).toBe("An unexpected problem occurred. Please try again.");
    expect(document.body.textContent).not.toContain("private service-token detail");
  },
);

it("delegates explicit recovery to retry through a focusable native button", () => {
  const retry = vi.fn();
  render(<ErrorBoundary error={new Error("failure")} retry={retry} />);
  const button = screen.getByRole("button", { name: "Try again" });
  expect(button.tagName).toBe("BUTTON");
  expect(button.getAttribute("type")).toBe("button");
  button.focus();
  expect(document.activeElement).toBe(button);
  expect(retry).not.toHaveBeenCalled();
  fireEvent.click(button);
  expect(retry).toHaveBeenCalledTimes(1);
  // This verifies callback delegation, not Next's server refetch/recovery lifecycle.
});
