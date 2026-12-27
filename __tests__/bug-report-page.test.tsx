import { act, fireEvent, render, screen } from "@testing-library/react";
import BugReportPage from "@/app/bug-report/page";

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("Bug Report Helper page", () => {
  const writeText = jest.fn();

  beforeEach(() => {
    window.localStorage.clear();
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  });

  it("says that it does not use AI", () => {
    render(<BugReportPage />);
    expect(screen.getByText("Template-based, no AI.")).toBeInTheDocument();
  });

  it("blocks copy and export until the required fields are filled in", () => {
    render(<BugReportPage />);
    expect(screen.getByRole("button", { name: "Copy for Jira" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Download .csv" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Fill in 5 required fields");

    click("Web: checkout");
    expect(screen.getByRole("button", { name: "Copy for Jira" })).toBeEnabled();
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("updates the preview while the user types", () => {
    render(<BugReportPage />);
    fireEvent.change(screen.getByLabelText("Steps to reproduce"), { target: { value: "Open the app\nTap Save" } });
    expect(screen.getByTestId("preview")).toHaveTextContent("1. Open the app 2. Tap Save");
    click("Jira Data Center");
    expect(screen.getByTestId("preview")).toHaveTextContent("# Open the app # Tap Save");
  });

  it("copies the description in the chosen format", async () => {
    render(<BugReportPage />);
    click("API: bookings");
    await act(async () => click("Copy for Jira"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("### Steps to reproduce"));
    click("Jira Data Center");
    await act(async () => click("Copy for Jira"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("h3. Steps to reproduce"));
    expect(screen.getByRole("status")).toHaveTextContent("Description copied.");
  });

  it("explains what to do when the browser blocks copying", async () => {
    writeText.mockRejectedValue(new Error("blocked"));
    render(<BugReportPage />);
    click("API: bookings");
    await act(async () => click("Copy title"));
    expect(screen.getByRole("status")).toHaveTextContent("Copying is blocked");
  });

  it("keeps the draft after a reload and clears it on request", () => {
    const { unmount } = render(<BugReportPage />);
    fireEvent.change(screen.getByLabelText("Bug title"), { target: { value: "Cart is empty after refresh" } });
    unmount();
    render(<BugReportPage />);
    expect(screen.getByLabelText("Bug title")).toHaveValue("Cart is empty after refresh");
    click("Clear form");
    expect(screen.getByLabelText("Bug title")).toHaveValue("");
  });

  it("opens normally when the saved draft is broken", () => {
    window.localStorage.setItem("testmind:bug-report-draft", "{broken");
    render(<BugReportPage />);
    expect(screen.getByLabelText("Bug title")).toHaveValue("");
  });
});
