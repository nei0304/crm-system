import { useEffect, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import axios from "axios";
import { toast } from "react-toastify";
import { deleteLead, listLeads, updateLead } from "../services/leadsService";
import type { LeadDTO } from "../types/api";

const PAGE_SIZE = 5;

const ListLeadsPage = () => {
  const queryClient = useQueryClient();
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [afterCursor, setAfterCursor] = useState<string | undefined>(undefined);
  const [cursorHistory, setCursorHistory] = useState<Array<string | undefined>>(
    [],
  );
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingSearchTerm, setPendingSearchTerm] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearchTerm(pendingSearchTerm);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [pendingSearchTerm]);

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["leads", PAGE_SIZE, afterCursor, searchTerm],
    placeholderData: keepPreviousData,
    queryFn: () =>
      listLeads({
        limit: PAGE_SIZE,
        after: afterCursor,
        q: searchTerm || undefined,
      }),
  });

  const leads = data?.items ?? [];
  const nextAfter = data?.paging?.nextAfter;
  const currentPage = cursorHistory.length + 1;
  const showPagination = leads.length > 0 || cursorHistory.length > 0;
  const isSearchPending = pendingSearchTerm !== searchTerm || isFetching;

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      name,
      email,
      company,
    }: {
      id: string;
      name: string;
      email: string;
      company?: string;
    }) =>
      updateLead(id, {
        name,
        email,
        company,
      }),
    onSuccess: async () => {
      toast.success("Lead atualizado com sucesso!");
      setEditingLeadId(null);
      setEditName("");
      setEditEmail("");
      setEditCompany("");
      await queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Erro ao atualizar lead");
        return;
      }
      toast.error("Erro inesperado ao atualizar lead");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteLead(id),
    onSuccess: async () => {
      toast.success("Lead removido com sucesso!");
      await queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Erro ao remover lead");
        return;
      }
      toast.error("Erro inesperado ao remover lead");
    },
  });

  const startEditing = (lead: LeadDTO) => {
    setEditingLeadId(lead.id);
    setEditName(lead.firstname ?? "");
    setEditEmail(lead.email ?? "");
    setEditCompany(lead.company ?? "");
  };

  const cancelEditing = () => {
    setEditingLeadId(null);
    setEditName("");
    setEditEmail("");
    setEditCompany("");
  };

  const handleSave = (id: string) => {
    updateMutation.mutate({
      id,
      name: editName.trim(),
      email: editEmail.trim(),
      company: editCompany.trim() || undefined,
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja remover este lead?")) {
      deleteMutation.mutate(id);
    }
  };

  const goToNextPage = () => {
    if (!nextAfter) {
      return;
    }

    setCursorHistory((previous) => [...previous, afterCursor]);
    setAfterCursor(nextAfter);
  };

  const applySearch = () => {
    setAfterCursor(undefined);
    setCursorHistory([]);
    setPendingSearchTerm(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput("");
    setPendingSearchTerm("");
    setSearchTerm("");
    setAfterCursor(undefined);
    setCursorHistory([]);
  };

  const goToPreviousPage = () => {
    if (cursorHistory.length === 0) {
      return;
    }

    const updatedHistory = [...cursorHistory];
    const previousCursor = updatedHistory.pop();
    setCursorHistory(updatedHistory);
    setAfterCursor(previousCursor);
  };

  const updatingLeadId = updateMutation.isPending
    ? updateMutation.variables?.id
    : null;
  const deletingLeadId = deleteMutation.isPending
    ? deleteMutation.variables
    : null;

  if (isLoading) return <p className="leads__loading">Carregando leads...</p>;

  if (error)
    return (
      <p className="leads__error">Erro ao carregar leads: {String(error)}</p>
    );

  return (
    <div className="leads-container">
      <h2 className="leads__title">Leads Cadastrados</h2>
      <form
        className="leads__search"
        onSubmit={(event) => {
          event.preventDefault();
          applySearch();
        }}
      >
        <input
          className="leads__input"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Buscar por nome, email ou empresa"
        />
        <button type="submit" className="leads__button leads__button--primary">
          Buscar
        </button>
        <button type="button" className="leads__button" onClick={clearSearch}>
          Limpar
        </button>
      </form>
      {isSearchPending ? (
        <p className="leads__search-status" aria-live="polite">
          Buscando...
        </p>
      ) : null}
      {leads.length === 0 ? (
        <p className="leads__empty">
          {searchTerm
            ? `Nenhum lead encontrado para "${searchTerm}".`
            : cursorHistory.length > 0
              ? "Nenhum lead nesta página. Você pode voltar para a página anterior."
              : "Nenhum lead cadastrado ainda."}
        </p>
      ) : (
        <>
          <ul className="leads__list">
            {leads.map((lead) => (
              <li key={lead.id} className="leads__item">
                {editingLeadId === lead.id ? (
                  <div className="leads__editor">
                    <input
                      className="leads__input"
                      value={editEmail}
                      onChange={(event) => setEditEmail(event.target.value)}
                      placeholder="Email"
                    />
                    <input
                      className="leads__input"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      placeholder="Nome"
                    />
                    <input
                      className="leads__input"
                      value={editCompany}
                      onChange={(event) => setEditCompany(event.target.value)}
                      placeholder="Empresa"
                    />
                    <div className="leads__actions">
                      <button
                        type="button"
                        className="leads__button leads__button--primary"
                        onClick={() => handleSave(lead.id)}
                        disabled={updatingLeadId === lead.id}
                      >
                        {updatingLeadId === lead.id ? "Salvando..." : "Salvar"}
                      </button>
                      <button
                        type="button"
                        className="leads__button"
                        onClick={cancelEditing}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="leads__email">{lead.email}</div>
                    <div className="leads__name">{lead.firstname}</div>
                    {lead.company && (
                      <div className="leads__company">{lead.company}</div>
                    )}
                    <div className="leads__actions">
                      <button
                        type="button"
                        className="leads__button leads__button--primary"
                        onClick={() => startEditing(lead)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="leads__button leads__button--danger"
                        onClick={() => handleDelete(lead.id)}
                        disabled={deletingLeadId === lead.id}
                      >
                        {deletingLeadId === lead.id
                          ? "Removendo..."
                          : "Remover"}
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {showPagination ? (
        <div className="leads__pagination">
          <button
            type="button"
            className="leads__button"
            onClick={goToPreviousPage}
            disabled={cursorHistory.length === 0 || isLoading}
          >
            Anterior
          </button>
          <span className="leads__page-indicator">Página {currentPage}</span>
          <button
            type="button"
            className="leads__button"
            onClick={goToNextPage}
            disabled={!nextAfter || isLoading}
          >
            Próxima
          </button>
        </div>
      ) : null}
    </div>
  );
};

export { ListLeadsPage };
