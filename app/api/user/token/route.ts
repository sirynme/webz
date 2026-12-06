import { NextResponse } from "next/server";
import { requireAuthenticatedSession } from "@/lib/api-auth";
import { generateApiToken } from "@/lib/auth";
import { User } from "@/models/User";

export async function POST() {
  const auth = await requireAuthenticatedSession();
  if (!auth.ok) return auth.response;

  const newToken = generateApiToken();
  const updated = await User.findByIdAndUpdate(
    auth.user._id,
    { $set: { apiToken: newToken } },
    { returnDocument: "after", select: "apiToken" }
  ).lean();

  return NextResponse.json({ apiToken: updated?.apiToken ?? newToken });
}
