import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleApiError, handleApiSuccess } from "../utils/errorHandler";
import { toast } from "react-toastify";

vi.mock("react-toastify", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe("errorHandler Utility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should handle API errors correctly", () => {
    const error = new Error("Test error");
    handleApiError(error);

    expect(toast.error).toHaveBeenCalledWith("Test error");
  });

  it("should handle success messages", () => {
    handleApiSuccess("Success!");

    expect(toast.success).toHaveBeenCalledWith("Success!");
  });
});
