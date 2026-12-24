import { env } from "./config/env";
import { buildApp } from "./build-app";

buildApp().listen(env.port, () => {
  console.info(`HappyFit API em http://localhost:${env.port}`);
});
