import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromCookies } from "@/lib/auth";
import { User, type UserPlan, type UserRole, type UserStatus } from "@/models/User";

export interface AuthenticatedUserDTO {
  id: string;
  fullName: string;
  email: string;
  company: string;
  role: UserRole;
  status: UserStatus;
  plan: UserPlan;
  apiToken: string;
  creditBalanceUsd: number;
  verifiedDomains: string[];
  isLoggedIn: boolean;
  loginCount: number;
  lastLoginAt: string | null;
}

export async function getAuthenticatedUserOrRedirect(options?: {
  requireAdmin?: boolean;
  loginNext?: string;
}): Promise<AuthenticatedUserDTO> {
  const session = await getSessionFromCookies();
  if (!session) {
    const next = options?.loginNext ? `?next=${encodeURIComponent(options.loginNext)}` : "";
    redirect(`/login${next}`);
  }

  await connectDB();
  const user = await User.findById(session.userId)
    .select(
      "fullName email company role status plan apiToken creditBalanceUsd verifiedDomains isLoggedIn loginCount lastLoginAt"
    )
    .lean();

  if (!user || user.status === "suspended") {
    redirect("/login");
  }

  if (options?.requireAdmin && user.role !== "admin") {
    redirect("/dashboard");
  }

  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    company: user.company,
    role: user.role,
    status: user.status,
    plan: user.plan,
    apiToken: user.apiToken,
    creditBalanceUsd: user.creditBalanceUsd,
    verifiedDomains: user.verifiedDomains ?? [],
    isLoggedIn: user.isLoggedIn,
    loginCount: user.loginCount,
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
  };
}
