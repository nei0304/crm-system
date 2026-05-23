import { AxiosError } from "axios";
import { toast } from "react-toastify";

/**
 * Captura erros do axios e exibe notificação
 */
export const handleApiError = (error: unknown, defaultMessage = "Erro ao processar requisição") => {
  if (error instanceof AxiosError) {
    const errorMessage = error.response?.data?.error || error.message || defaultMessage;
    toast.error(String(errorMessage));
    return;
  }

  if (error instanceof Error) {
    toast.error(error.message);
    return;
  }

  toast.error(defaultMessage);
};

/**
 * Trata sucesso de operações
 */
export const handleApiSuccess = (message = "Operação realizada com sucesso!") => {
  toast.success(message);
};
