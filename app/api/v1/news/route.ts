import { handleIntelFeedRequest } from "@/lib/v1-handler";
import { openWebQuerySchema } from "@/lib/validators";

export async function GET(request: Request) {
  return handleIntelFeedRequest(request, {
    endpoint: "/api/v1/news",
    feed: "open_news",
    schema: openWebQuerySchema,
  });
}
