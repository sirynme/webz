import { handleIntelFeedRequest } from "@/lib/v1-handler";
import { openWebQuerySchema } from "@/lib/validators";

export async function GET(request: Request) {
  return handleIntelFeedRequest(request, {
    endpoint: "/api/v1/forums",
    feed: "open_forums",
    schema: openWebQuerySchema,
  });
}
