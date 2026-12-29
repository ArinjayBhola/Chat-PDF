import { db } from "@/lib/db";
import { userSubscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { cache } from "react";

type SubscriptionStatus = Pick<
  typeof userSubscriptions.$inferSelect,
  "dodoPaymentId" | "dodoSubscriptionId" | "subscriptionEndDate" | "status"
>;

export function isSubscriptionActive(userSubscription: SubscriptionStatus | undefined): boolean {
  return !!userSubscription &&
    (!!userSubscription.dodoPaymentId || !!userSubscription.dodoSubscriptionId) &&
    !!userSubscription.subscriptionEndDate &&
    userSubscription.subscriptionEndDate.getTime() > Date.now() &&
    userSubscription.status !== "expired" &&
    userSubscription.status !== "failed";
}

export const checkSubscriptionForUser = cache(async (userId: string) => {
  const [userSubscription] = await db
    .select({
      dodoPaymentId: userSubscriptions.dodoPaymentId,
      dodoSubscriptionId: userSubscriptions.dodoSubscriptionId,
      subscriptionEndDate: userSubscriptions.subscriptionEndDate,
      status: userSubscriptions.status,
    })
    .from(userSubscriptions)
    .where(eq(userSubscriptions.userId, userId))
    .limit(1);

  return isSubscriptionActive(userSubscription);
});

export const checkSubscription = cache(async () => {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return false;
  }

  return checkSubscriptionForUser(session.user.id);
});
