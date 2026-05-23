/**
 * Tipos compartilhados entre frontend e backend
 */

export interface LeadDTO {
  id: string;
  email: string;
  firstname: string;
  company?: string;
  lifecyclestage: string;
}

export interface CreateLeadRequest {
  name: string;
  email: string;
  company?: string;
  message: string;
}

export interface UpdateLeadRequest {
  name?: string;
  email?: string;
  company?: string;
  message?: string;
}

export interface DeleteLeadResponse {
  success: true;
}

export interface ListLeadsParams {
  limit?: number;
  after?: string;
  q?: string;
}

export interface LeadsPageResponse {
  items: LeadDTO[];
  paging?: {
    nextAfter?: string;
  };
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success?: boolean;
}
