import { api } from "./api";
import type {
  ApiResponse,
  CreateLeadRequest,
  DeleteLeadResponse,
  LeadDTO,
  LeadsPageResponse,
  ListLeadsParams,
  UpdateLeadRequest,
} from "../types/api";


const LEADS_BASE_PATH = `/leads`;
const CREATE_LEAD_PATH = `/create-lead`;

const getLeadPath = (id: string) => `${LEADS_BASE_PATH}/${id}`;

const getData = async <TResponse, TParams extends object = object>(
  path: string,
  params?: TParams,
): Promise<TResponse> => {
  const response = await api.get<TResponse>(path, { params });
  return response.data;
};

const postData = async <TResponse, TPayload>(
  path: string,
  payload: TPayload,
): Promise<TResponse> => {
  const response = await api.post<TResponse>(path, payload);
  return response.data;
};

const patchData = async <TResponse, TPayload>(
  path: string,
  payload: TPayload,
): Promise<TResponse> => {
  const response = await api.patch<TResponse>(path, payload);
  return response.data;
};

const deleteData = async <T>(path: string): Promise<T> => {
  const response = await api.delete<T>(path);
  return response.data;
};

const createLead = async (
  payload: CreateLeadRequest,
): Promise<ApiResponse<{ id: string }>> => {
  return postData(CREATE_LEAD_PATH, payload);
};

const listLeads = async (
  params: ListLeadsParams = {},
): Promise<LeadsPageResponse> => getData(LEADS_BASE_PATH, params);

const getLeadById = async (id: string): Promise<LeadDTO> =>
  getData(getLeadPath(id));

const updateLead = async (
  id: string,
  payload: UpdateLeadRequest,
): Promise<LeadDTO> => patchData(getLeadPath(id), payload);

const deleteLead = async (id: string): Promise<DeleteLeadResponse> =>
  deleteData(getLeadPath(id));

export { createLead, deleteLead, getLeadById, listLeads, updateLead };
