import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { app } from "./app.js";

const originalToken = process.env.HUBSPOT_PRIVATE_APP_TOKEN;

describe("API endpoints", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = originalToken;
  });

  it("returns 500 when token is missing on create-lead", async () => {
    delete process.env.HUBSPOT_PRIVATE_APP_TOKEN;

    const response = await request(app).post("/api/create-lead").send({
      name: "Joao Silva",
      email: "joao@email.com",
      message: "Mensagem valida com mais de dez caracteres",
    });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: "Token do HubSpot não configurado",
    });
  });

  it("returns 400 for invalid payload without calling HubSpot", async () => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = "token-test";
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const response = await request(app).post("/api/create-lead").send({
      name: "Jo",
      email: "invalido",
      message: "curta",
    });

    expect(response.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns 409 on HubSpot conflict", async () => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = "token-test";

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      json: async () => ({ category: "CONFLICT" }),
    } as Response);

    const response = await request(app).post("/api/create-lead").send({
      name: "Joao Silva",
      email: "joao@email.com",
      message: "Mensagem valida com mais de dez caracteres",
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: "Email já cadastrado no CRM" });
  });

  it("maps leads payload from HubSpot", async () => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = "token-test";

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          {
            id: "123",
            properties: {
              email: "lead@crm.com",
              firstname: "Lead",
              company: "Company",
              lifecyclestage: "lead",
            },
          },
        ],
        paging: {
          next: {
            after: "cursor-2",
          },
        },
      }),
    } as Response);

    const response = await request(app).get("/api/leads");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      items: [
        {
          id: "123",
          email: "lead@crm.com",
          firstname: "Lead",
          company: "Company",
          lifecyclestage: "lead",
        },
      ],
      paging: {
        nextAfter: "cursor-2",
      },
    });
  });

  it("searches leads by query text with cursor", async () => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = "token-test";

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          {
            id: "s1",
            properties: {
              email: "maria@mail.com",
              firstname: "Maria",
              company: "Acme",
              lifecyclestage: "lead",
            },
          },
        ],
        paging: {
          next: {
            after: "next-cursor",
          },
        },
      }),
    } as Response);

    const response = await request(app)
      .get("/api/leads")
      .query({ q: "maria", limit: 5, after: "cursor-1" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      items: [
        {
          id: "s1",
          email: "maria@mail.com",
          firstname: "Maria",
          company: "Acme",
          lifecyclestage: "lead",
        },
      ],
      paging: {
        nextAfter: "next-cursor",
      },
    });

    expect(fetchSpy).toHaveBeenCalled();
    expect(String(fetchSpy.mock.calls[0]?.[0])).toContain("/search");
  });

  it("gets lead by id", async () => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = "token-test";

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: "abc123",
        properties: {
          email: "john@crm.com",
          firstname: "John",
          company: "Acme",
          lifecyclestage: "lead",
        },
      }),
    } as Response);

    const response = await request(app).get("/api/leads/abc123");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: "abc123",
      email: "john@crm.com",
      firstname: "John",
      company: "Acme",
      lifecyclestage: "lead",
    });
  });

  it("updates lead by id", async () => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = "token-test";

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: "abc123",
        properties: {
          email: "john@crm.com",
          firstname: "John Updated",
          company: "Acme Updated",
          lifecyclestage: "lead",
        },
      }),
    } as Response);

    const response = await request(app).patch("/api/leads/abc123").send({
      name: "John Updated",
      company: "Acme Updated",
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: "abc123",
      email: "john@crm.com",
      firstname: "John Updated",
      company: "Acme Updated",
      lifecyclestage: "lead",
    });
  });

  it("deletes lead by id", async () => {
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = "token-test";

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
    } as Response);

    const response = await request(app).delete("/api/leads/abc123");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ success: true });
  });
});
