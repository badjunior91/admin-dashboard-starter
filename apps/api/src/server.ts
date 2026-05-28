import { env } from "./config/env.js";
import { app } from "./app.js";

app.listen(env.API_PORT, "0.0.0.0", () => {
  console.log(`API listening on http://0.0.0.0:${env.API_PORT}`);
});
