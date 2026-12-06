import { handleIntelFeedRequest } from "@/lib/v1-handler";
import { domainIntelQuerySchema } from "@/lib/validators";

export async function GET(request: Request) {
  return handleIntelFeedRequest(request, {
    endpoint: "/api/v1/cookies",
    feed: "cookies",
    schema: domainIntelQuerySchema,
  });
}
