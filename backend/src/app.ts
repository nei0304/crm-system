import express from "express";
import cors from "cors";
import "dotenv/config";
// Log seguro para depuração do token do HubSpot
if (process.env.HUBSPOT_PRIVATE_APP_TOKEN) {
  console.log(
    "[DEBUG] HUBSPOT_PRIVATE_APP_TOKEN carregado (prefixo):",
    process.env.HUBSPOT_PRIVATE_APP_TOKEN.slice(0, 8) + "... (oculto)",
  );
} else {
  console.warn(
    "[DEBUG] HUBSPOT_PRIVATE_APP_TOKEN NÃO encontrado no process.env",
  );
}
import { z } from "zod";

const app = express();
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN ?? "http://localhost:5173";
const HUBSPOT_CONTACTS_URL = "https://api.hubapi.com/crm/v3/objects/contacts";
const HUBSPOT_CONTACTS_SEARCH_URL =
  "https://api.hubapi.com/crm/v3/objects/contacts/search";

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

type LeadPayload = {
  name: string;
  email: string;
  company?: string;
  message: string;
};

type ApiError = { error: string };
type ApiSuccess = { id: string; success: true };

// Schema de validação com Zod
const leadSchema = z.object({
  name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
  email: z.string().email("Email inválido"),
  company: z.string().optional(),
  message: z.string().min(10, "Mensagem deve ter no mínimo 10 caracteres"),
});

const leadUpdateSchema = leadSchema.partial();

const normalizeLeadPayload = (payload: Partial<LeadPayload>) => ({
  name: payload.name?.trim() ?? "",
  email: payload.email?.trim() ?? "",
  company: payload.company?.trim() ?? "",
  message: payload.message?.trim() ?? "",
});

const getHubSpotErrorMessage = (data: unknown): string => {
  if (typeof data === "object" && data !== null && "message" in data) {
    const maybeMessage = (data as { message?: unknown }).message;
    if (typeof maybeMessage === "string" && maybeMessage.length > 0) {
      return maybeMessage;
    }
  }
  return "Falha ao criar lead no CRM";
};

const isHubSpotConflictError = (data: unknown): boolean => {
  if (typeof data !== "object" || data === null || !("category" in data)) {
    return false;
  }

  return (data as { category?: unknown }).category === "CONFLICT";
};

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/create-lead", async (req, res) => {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (!token) {
    return res.status(500).json({ error: "Token do HubSpot não configurado" });
  }

  // Validar com Zod
  const validationResult = leadSchema.safeParse(req.body);
  if (!validationResult.success) {
    return res.status(400).json({
      error: validationResult.error.message || "Dados inválidos",
    });
  }

  const { name, email, company, message } = validationResult.data;

  try {
    const hubspotRes = await fetch(HUBSPOT_CONTACTS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        properties: {
          email,
          firstname: name,
          company,
          message,
          lifecyclestage: "lead",
        },
      }),
    });

    const data = (await hubspotRes.json().catch(() => null)) as unknown;

    if (!hubspotRes.ok) {
      if (isHubSpotConflictError(data)) {
        return res.status(409).json({ error: "Email já cadastrado no CRM" });
      }
      return res.status(400).json({ error: getHubSpotErrorMessage(data) });
    }

    const leadId =
      typeof data === "object" &&
      data !== null &&
      "id" in data &&
      typeof (data as { id?: unknown }).id === "string"
        ? (data as { id: string }).id
        : "";

    console.log("Lead criado no HubSpot:", leadId || "(sem id retornado)");
    return res.json({ id: leadId, success: true });
  } catch (e) {
    console.error("Erro ao criar lead no HubSpot:", e);
    return res.status(500).json({ error: "Erro interno" });
  }
});

app.get("/api/leads", async (req, res) => {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (!token) {
    return res.status(500).json({ error: "Token do HubSpot não configurado" });
  }

  const limitRaw = Number(req.query.limit ?? 5);
  const limit = Number.isFinite(limitRaw)
    ? Math.min(Math.max(Math.trunc(limitRaw), 1), 50)
    : 5;
  const after =
    typeof req.query.after === "string" && req.query.after.trim().length > 0
      ? req.query.after.trim()
      : undefined;
  const q =
    typeof req.query.q === "string" && req.query.q.trim().length > 0
      ? req.query.q.trim()
      : undefined;

  try {
    const response = q
      ? await fetch(HUBSPOT_CONTACTS_SEARCH_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: q,
            limit,
            after,
            properties: ["email", "firstname", "company", "lifecyclestage"],
          }),
        })
      : await fetch(
          `${HUBSPOT_CONTACTS_URL}?${new URLSearchParams(
            Object.assign(
              {
                limit: String(limit),
                properties: "email,firstname,company,lifecyclestage",
              },
              after ? { after } : {},
            ),
          ).toString()}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

    const data = (await response.json().catch(() => null)) as unknown;

    if (!response.ok) {
      console.error("Erro ao buscar leads do HubSpot:", data);
      return res.status(400).json({ error: getHubSpotErrorMessage(data) });
    }

    const payload = data as {
      results?: Record<string, unknown>[];
      paging?: { next?: { after?: unknown } };
    };

    // Mapear resposta do HubSpot
    const leads = Array.isArray(payload.results)
      ? (data as { results: Record<string, unknown>[] }).results.map(
          (contact) => {
            const props = (contact.properties as Record<string, unknown>) ?? {};
            return {
              id: contact.id,
              email: props.email ?? "",
              firstname: props.firstname ?? "",
              company: props.company ?? "",
              lifecyclestage: props.lifecyclestage ?? "lead",
            };
          },
        )
      : [];

    const nextAfter =
      payload.paging &&
      payload.paging.next &&
      typeof payload.paging.next.after === "string"
        ? payload.paging.next.after
        : undefined;

    return res.json({
      items: leads,
      paging: {
        nextAfter,
      },
    });
  } catch (e) {
    console.error("Erro ao buscar leads:", e);
    return res.status(500).json({ error: "Erro interno ao buscar leads" });
  }
});

app.get("/api/leads/:id", async (req, res) => {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (!token) {
    return res.status(500).json({ error: "Token do HubSpot não configurado" });
  }

  const leadId = req.params.id?.trim();
  if (!leadId) {
    return res.status(400).json({ error: "Id do lead é obrigatório" });
  }

  try {
    const response = await fetch(
      `${HUBSPOT_CONTACTS_URL}/${encodeURIComponent(leadId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      },
    );

    const data = (await response.json().catch(() => null)) as unknown;

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ error: getHubSpotErrorMessage(data) });
    }

    const contact = data as {
      id?: unknown;
      properties?: Record<string, unknown>;
    };
    const props = contact.properties ?? {};

    return res.json({
      id: typeof contact.id === "string" ? contact.id : leadId,
      email: props.email ?? "",
      firstname: props.firstname ?? "",
      company: props.company ?? "",
      lifecyclestage: props.lifecyclestage ?? "lead",
    });
  } catch (e) {
    console.error("Erro ao buscar lead por id:", e);
    return res.status(500).json({ error: "Erro interno ao buscar lead" });
  }
});

app.patch("/api/leads/:id", async (req, res) => {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (!token) {
    return res.status(500).json({ error: "Token do HubSpot não configurado" });
  }

  const leadId = req.params.id?.trim();
  if (!leadId) {
    return res.status(400).json({ error: "Id do lead é obrigatório" });
  }

  const validation = leadUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      error: validation.error.message || "Dados inválidos",
    });
  }

  const payload = validation.data;
  const properties: Record<string, string> = {};

  if (payload.name !== undefined) properties.firstname = payload.name;
  if (payload.email !== undefined) properties.email = payload.email;
  if (payload.company !== undefined) properties.company = payload.company;
  if (payload.message !== undefined) properties.message = payload.message;

  try {
    const response = await fetch(
      `${HUBSPOT_CONTACTS_URL}/${encodeURIComponent(leadId)}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ properties }),
      },
    );

    const data = (await response.json().catch(() => null)) as unknown;

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ error: getHubSpotErrorMessage(data) });
    }

    const updated = data as {
      id?: unknown;
      properties?: Record<string, unknown>;
    };
    const props = updated.properties ?? {};

    return res.json({
      id: typeof updated.id === "string" ? updated.id : leadId,
      email: props.email ?? "",
      firstname: props.firstname ?? "",
      company: props.company ?? "",
      lifecyclestage: props.lifecyclestage ?? "lead",
    });
  } catch (e) {
    console.error("Erro ao atualizar lead:", e);
    return res.status(500).json({ error: "Erro interno ao atualizar lead" });
  }
});

app.delete("/api/leads/:id", async (req, res) => {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (!token) {
    return res.status(500).json({ error: "Token do HubSpot não configurado" });
  }

  const leadId = req.params.id?.trim();
  if (!leadId) {
    return res.status(400).json({ error: "Id do lead é obrigatório" });
  }

  try {
    const response = await fetch(
      `${HUBSPOT_CONTACTS_URL}/${encodeURIComponent(leadId)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as unknown;
      return res
        .status(response.status)
        .json({ error: getHubSpotErrorMessage(data) });
    }

    return res.json({ success: true });
  } catch (e) {
    console.error("Erro ao remover lead:", e);
    return res.status(500).json({ error: "Erro interno ao remover lead" });
  }
});

export { app };
