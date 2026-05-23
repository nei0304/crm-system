import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import axios from "axios";
import { createLead } from "./services/leadsService";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Schema de validação com Zod
const leadSchema = z.object({
  name: z.string().min(3, "Nome precisa ter no mínimo 3 letras"),
  email: z.string().email("Email inválido"),
  company: z.string().optional(),
  message: z.string().min(10, "Mensagem muito curta. Mínimo 10 caracteres"),
});

type LeadData = z.infer<typeof leadSchema>;

function App() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadData>({
    resolver: zodResolver(leadSchema),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data: LeadData) => createLead(data),
    onSuccess: () => {
      toast.success("Lead enviado pro CRM com sucesso!");
      reset(); // limpa o form
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Erro ao enviar lead");
      } else {
        toast.error("Erro de rede. Tenta de novo.");
      }
    },
  });

  const onSubmit = (data: LeadData) => {
    mutate(data);
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="form">
        <h1 className="form__title">Cadastrar Lead</h1>

        <div className="form__group">
          <input
            {...register("name")}
            placeholder="Nome"
            className={`form__input ${errors.name ? "form__input--error" : ""}`}
          />
          {errors.name && <p className="form__error">{errors.name.message}</p>}
        </div>

        <div className="form__group">
          <input
            {...register("email")}
            type="email"
            placeholder="Email"
            className={`form__input ${errors.email ? "form__input--error" : ""}`}
          />
          {errors.email && (
            <p className="form__error">{errors.email.message}</p>
          )}
        </div>

        <div className="form__group">
          <input
            {...register("company")}
            placeholder="Empresa"
            className="form__input"
          />
        </div>

        <div className="form__group">
          <textarea
            {...register("message")}
            placeholder="Mensagem"
            className={`form__input ${errors.message ? "form__input--error" : ""}`}
            rows={5}
          />
          {errors.message && (
            <p className="form__error">{errors.message.message}</p>
          )}
        </div>

        <button type="submit" disabled={isPending} className="form__button">
          {isPending ? "Enviando..." : "Enviar pro CRM"}
        </button>
      </form>

      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        theme="colored"
      />
    </div>
  );
}

export default App;
