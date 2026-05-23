import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import axios from "axios";
import { createLead } from "./services/leadsService";

const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("react-toastify", () => ({
  ToastContainer: () => null,
  toast: {
    success: (...args: unknown[]) => toastSuccess(...args),
    error: (...args: unknown[]) => toastError(...args),
  },
}));

vi.mock("./services/leadsService", () => ({
  createLead: vi.fn(),
}));

const mockedCreateLead = vi.mocked(createLead);

const renderWithProviders = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
};

describe("App lead form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows validation errors for invalid payload", async () => {
    renderWithProviders();

    fireEvent.input(screen.getByPlaceholderText("Nome"), {
      target: { value: "Jo" },
    });
    fireEvent.input(screen.getByPlaceholderText("Email"), {
      target: { value: "email-invalido" },
    });
    fireEvent.input(screen.getByPlaceholderText("Mensagem"), {
      target: { value: "curta" },
    });

    fireEvent.click(screen.getByRole("button", { name: /enviar pro crm/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Nome precisa ter no mínimo 3 letras/i),
      ).toBeTruthy();
      expect(screen.getByText(/Email inválido/i)).toBeTruthy();
      expect(
        screen.getByText(/Mensagem muito curta\. Mínimo 10 caracteres/i),
      ).toBeTruthy();
    });

    expect(mockedCreateLead).not.toHaveBeenCalled();
  });

  it("submits valid payload and shows success toast", async () => {
    mockedCreateLead.mockResolvedValueOnce({
      id: "123",
      success: true,
    } as never);

    renderWithProviders();

    fireEvent.input(screen.getByPlaceholderText("Nome"), {
      target: { value: "Joao Silva" },
    });
    fireEvent.input(screen.getByPlaceholderText("Email"), {
      target: { value: "joao@email.com" },
    });
    fireEvent.input(screen.getByPlaceholderText("Empresa"), {
      target: { value: "ACME" },
    });
    fireEvent.input(screen.getByPlaceholderText("Mensagem"), {
      target: { value: "Mensagem valida com mais de dez caracteres" },
    });

    fireEvent.click(screen.getByRole("button", { name: /enviar pro crm/i }));

    await waitFor(() => {
      expect(mockedCreateLead).toHaveBeenCalledWith({
        name: "Joao Silva",
        email: "joao@email.com",
        company: "ACME",
        message: "Mensagem valida com mais de dez caracteres",
      });
    });

    expect(toastSuccess).toHaveBeenCalledWith(
      "Lead enviado pro CRM com sucesso!",
    );
  });

  it("shows backend axios error message on failed submit", async () => {
    const axiosError = {
      response: { data: { error: "Email já cadastrado no CRM" } },
    };

    vi.spyOn(axios, "isAxiosError").mockReturnValue(true);
    mockedCreateLead.mockRejectedValueOnce(axiosError);

    renderWithProviders();

    fireEvent.input(screen.getByPlaceholderText("Nome"), {
      target: { value: "Joao Silva" },
    });
    fireEvent.input(screen.getByPlaceholderText("Email"), {
      target: { value: "joao@email.com" },
    });
    fireEvent.input(screen.getByPlaceholderText("Mensagem"), {
      target: { value: "Mensagem valida com mais de dez caracteres" },
    });

    fireEvent.click(screen.getByRole("button", { name: /enviar pro crm/i }));

    await waitFor(() => {
      expect(toastError).toHaveBeenCalledWith("Email já cadastrado no CRM");
    });
  });
});
