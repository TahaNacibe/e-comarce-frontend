/** Standalone mock of the REST API (00-shared-contract) on :4000. Run with `pnpm mock`. */
import { createServer } from "@mswjs/http-middleware";
import { handlers } from "./handlers";

const port = Number(process.env.MOCK_PORT ?? 4000);
createServer(...handlers).listen(port, () => console.info(`[mocks] mock API on http://localhost:${port}/api/v1`));
