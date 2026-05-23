import { app } from "./app.js";

const DEFAULT_PORT = 3000;
const portFromEnv = Number(process.env.PORT);
const port =
  Number.isInteger(portFromEnv) && portFromEnv > 0 ? portFromEnv : DEFAULT_PORT;

if (port === DEFAULT_PORT && process.env.PORT) {
  console.warn(`PORT inválida (${process.env.PORT}). Usando ${DEFAULT_PORT}.`);
}

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
