import { describe, it, expect } from "vitest";
import { z } from "zod";

// Simulando o schema do backend
const leadSchema = z.object({
  name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
  email: z.string().email("Email inválido"),
  company: z.string().optional(),
  message: z.string().min(10, "Mensagem deve ter no mínimo 10 caracteres"),
});

describe("Lead Schema Validation", () => {
  it("should validate correct lead data", () => {
    const validData = {
      name: "John Doe",
      email: "john@example.com",
      company: "Tech Corp",
      message: "This is a test message for validation",
    };

    const result = leadSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("should reject invalid email", () => {
    const invalidData = {
      name: "John Doe",
      email: "invalid-email",
      message: "This is a test message for validation",
    };

    const result = leadSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should reject short name", () => {
    const invalidData = {
      name: "Jo",
      email: "john@example.com",
      message: "This is a test message for validation",
    };

    const result = leadSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should reject short message", () => {
    const invalidData = {
      name: "John Doe",
      email: "john@example.com",
      message: "short",
    };

    const result = leadSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
