import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ListLeadsPage } from "./pages/ListLeads";
import { Layout } from "./layout";
import App from "./App";

/**
 * Configuração das rotas
 */
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <App />,
      },
      {
        path: "/leads",
        element: <ListLeadsPage />,
      },
    ],
  },
]);

export function Router() {
  return (
    <RouterProvider router={router} future={{ v7_startTransition: true }} />
  );
}
