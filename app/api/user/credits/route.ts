import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedSession } from "@/lib/api-auth";
import { User } from "@/models/User";

const topUpSchema = z.object({
  amountUsd: z.number().refine((n) => n === 10 || n === 25 || n === 50, {
    message: "Top-up simulator supports $10, $25, or $50 increments",
  }),
});

export async function POST(request: Request) {
  const auth = await requireAuthenticatedSession();
  if (!auth.ok) return auth.response;

  const body: unknown = await request.json().catch(() => null);
  const parsed = topUpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation Error", message: parsed.error.issues[0]?.message ?? "Invalid amount" },
      { status: 422 }
    );
  }

  const updated = await User.findByIdAndUpdate(
    auth.user._id,
    [
      {
        $set: {
          creditBalanceUsd: {
            $round: [{ $add: ["$creditBalanceUsd", parsed.data.amountUsd] }, 4],
          },
          plan: {
            $cond: [{ $eq: ["$plan", "free"] }, "payg", "$plan"],
          },
        },
      },
    ],
    { returnDocument: "after", select: "creditBalanceUsd plan", updatePipeline: true }
  ).lean();

  return NextResponse.json({
    creditBalanceUsd: updated?.creditBalanceUsd ?? auth.user.creditBalanceUsd,
    plan: updated?.plan ?? auth.user.plan,
  });
}
