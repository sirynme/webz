import { handleIntelFeedRequest } from "@/lib/v1-handler";
import { darkWebQuerySchema } from "@/lib/validators";

export async function GET(request: Request) {
  return handleIntelFeedRequest(request, {
    endpoint: "/api/v1/darkweb",
    feed: "darkweb",
    schema: darkWebQuerySchema,
  });
}
