import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { ListLeadsPage } from "../pages/ListLeads";
import { deleteLead, listLeads, updateLead } from "../services/leadsService";

const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("react-toastify", () => ({
  toast: {
    success: (...args: unknown[]) => toastSuccess(...args),
    error: (...args: unknown[]) => toastError(...args),
  },
}));

vi.mock("../services/leadsService", () => ({
  listLeads: vi.fn(),
  updateLead: vi.fn(),
  deleteLead: vi.fn(),
}));

const mockedListLeads = vi.mocked(listLeads);
const mockedUpdateLead = vi.mocked(updateLead);
const mockedDeleteLead = vi.mocked(deleteLead);

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("ListLeads Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  it("renders empty state when no leads", async () => {
    mockedListLeads.mockResolvedValueOnce({
      items: [],
      paging: {},
    });

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText(/Nenhum lead cadastrado/i)).toBeTruthy();
    });
  });

  it("renders leads list when data is available", async () => {
    const mockLeads = [
      {
        id: "1",
        email: "test@example.com",
        firstname: "John",
        company: "Tech Corp",
        lifecyclestage: "lead",
      },
    ];
    mockedListLeads.mockResolvedValueOnce({
      items: mockLeads,
      paging: {},
    });

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText("test@example.com")).toBeTruthy();
      expect(screen.getByText("John")).toBeTruthy();
    });
  });

  it("renders error state when request fails", async () => {
    mockedListLeads.mockRejectedValueOnce(new Error("Falha de rede"));

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText(/Erro ao carregar leads/i)).toBeTruthy();
    });
  });

  it("updates a lead when editing and saving", async () => {
    const mockLeads = [
      {
        id: "1",
        email: "test@example.com",
        firstname: "John",
        company: "Tech Corp",
        lifecyclestage: "lead",
      },
    ];

    mockedListLeads.mockResolvedValue({
      items: mockLeads,
      paging: {},
    });
    mockedUpdateLead.mockResolvedValue({
      ...mockLeads[0],
      firstname: "Jane",
    });

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Editar" })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByPlaceholderText("Nome"), {
      target: { value: "Jane" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(mockedUpdateLead).toHaveBeenCalledWith("1", {
        name: "Jane",
        email: "test@example.com",
        company: "Tech Corp",
      });
    });

    expect(toastSuccess).toHaveBeenCalledWith("Lead atualizado com sucesso!");
  });

  it("deletes a lead when remove is confirmed", async () => {
    const mockLeads = [
      {
        id: "1",
        email: "test@example.com",
        firstname: "John",
        company: "Tech Corp",
        lifecyclestage: "lead",
      },
    ];

    mockedListLeads.mockResolvedValue({
      items: mockLeads,
      paging: {},
    });
    mockedDeleteLead.mockResolvedValue({ success: true });

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Remover" })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Remover" }));

    await waitFor(() => {
      expect(mockedDeleteLead).toHaveBeenCalledWith("1");
    });

    expect(toastSuccess).toHaveBeenCalledWith("Lead removido com sucesso!");
  });

  it("paginates leads list", async () => {
    const mockLeads = Array.from({ length: 6 }, (_, index) => ({
      id: String(index + 1),
      email: `user${index + 1}@mail.com`,
      firstname: `User ${index + 1}`,
      company: "Company",
      lifecyclestage: "lead",
    }));

    mockedListLeads
      .mockResolvedValueOnce({
        items: mockLeads.slice(0, 5),
        paging: { nextAfter: "cursor-2" },
      })
      .mockResolvedValueOnce({
        items: mockLeads.slice(5),
        paging: {},
      });

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText("Página 1")).toBeTruthy();
      expect(screen.getByText("user1@mail.com")).toBeTruthy();
    });

    expect(screen.queryByText("user6@mail.com")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));

    await waitFor(() => {
      expect(screen.getByText("Página 2")).toBeTruthy();
      expect(screen.getByText("user6@mail.com")).toBeTruthy();
    });

    expect(mockedListLeads).toHaveBeenNthCalledWith(1, {
      limit: 5,
      after: undefined,
      q: undefined,
    });
    expect(mockedListLeads).toHaveBeenNthCalledWith(2, {
      limit: 5,
      after: "cursor-2",
      q: undefined,
    });
  });

  it("searches leads by text and resets cursor", async () => {
    mockedListLeads
      .mockResolvedValueOnce({
        items: [
          {
            id: "1",
            email: "john@mail.com",
            firstname: "John",
            company: "Acme",
            lifecyclestage: "lead",
          },
        ],
        paging: {},
      })
      .mockResolvedValueOnce({
        items: [
          {
            id: "2",
            email: "maria@mail.com",
            firstname: "Maria",
            company: "Acme",
            lifecyclestage: "lead",
          },
        ],
        paging: {},
      });

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText("john@mail.com")).toBeTruthy();
    });

    fireEvent.change(
      screen.getByPlaceholderText("Buscar por nome, email ou empresa"),
      {
        target: { value: "maria" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));

    await waitFor(() => {
      expect(screen.getByText("maria@mail.com")).toBeTruthy();
    });

    expect(mockedListLeads).toHaveBeenNthCalledWith(2, {
      limit: 5,
      after: undefined,
      q: "maria",
    });
  });

  it("shows searching status while debounce and request are in progress", async () => {
    let resolveSearch:
      | ((value: {
          items: Array<{
            id: string;
            email: string;
            firstname: string;
            company: string;
            lifecyclestage: string;
          }>;
          paging: Record<string, never>;
        }) => void)
      | undefined;

    mockedListLeads
      .mockResolvedValueOnce({
        items: [
          {
            id: "1",
            email: "john@mail.com",
            firstname: "John",
            company: "Acme",
            lifecyclestage: "lead",
          },
        ],
        paging: {},
      })
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSearch = resolve;
          }),
      );

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText("john@mail.com")).toBeTruthy();
    });

    fireEvent.change(
      screen.getByPlaceholderText("Buscar por nome, email ou empresa"),
      {
        target: { value: "maria" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(screen.getByText("Buscando...")).toBeTruthy();

    await waitFor(() => {
      expect(mockedListLeads).toHaveBeenNthCalledWith(2, {
        limit: 5,
        after: undefined,
        q: "maria",
      });
      expect(screen.getByText("Buscando...")).toBeTruthy();
    });

    resolveSearch?.({
      items: [
        {
          id: "2",
          email: "maria@mail.com",
          firstname: "Maria",
          company: "Acme",
          lifecyclestage: "lead",
        },
      ],
      paging: {},
    });

    await waitFor(() => {
      expect(screen.queryByText("Buscando...")).toBeNull();
      expect(screen.getByText("maria@mail.com")).toBeTruthy();
    });
  });

  it("keeps pagination visible when current cursor page is empty", async () => {
    mockedListLeads
      .mockResolvedValueOnce({
        items: [
          {
            id: "1",
            email: "user1@mail.com",
            firstname: "User 1",
            company: "Company",
            lifecyclestage: "lead",
          },
        ],
        paging: { nextAfter: "cursor-2" },
      })
      .mockResolvedValueOnce({
        items: [],
        paging: {},
      })
      .mockResolvedValueOnce({
        items: [
          {
            id: "1",
            email: "user1@mail.com",
            firstname: "User 1",
            company: "Company",
            lifecyclestage: "lead",
          },
        ],
        paging: { nextAfter: "cursor-2" },
      });

    render(<ListLeadsPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText("Página 1")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));

    await waitFor(() => {
      expect(
        screen.getByText(/Nenhum lead nesta página\. Você pode voltar/i),
      ).toBeTruthy();
      expect(screen.getByText("Página 2")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));

    await waitFor(() => {
      expect(screen.getByText("Página 1")).toBeTruthy();
      expect(screen.getByText("user1@mail.com")).toBeTruthy();
    });
  });
});
