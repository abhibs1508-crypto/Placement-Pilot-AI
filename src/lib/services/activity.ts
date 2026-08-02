import { db } from "@/db/client";
import { ActivityType } from "@prisma/client";

/**
 * Logs a user action to the activities database log table.
 * Gracefully logs to the server console if the database is offline/unreachable.
 */
export async function logActivity(userId: string, type: ActivityType, detail: string) {
  try {
    await db.activity.create({
      data: {
        userId,
        type,
        detail,
      },
    });
    return { success: true };
  } catch (error) {
    console.warn(`[Activity Log Warning] Failed to log database activity locally (offline): ${type} - ${detail}`, error);
    return { success: false, error };
  }
}

/**
 * Retrieves the recent activity log for a specific user, ordered chronologically.
 */
export async function getRecentActivities(userId: string, limit = 5) {
  try {
    const activities = await db.activity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return { success: true, activities };
  } catch (error) {
    console.warn(`[Activity Query Warning] Failed to query activities from database (offline)`, error);
    return { success: false, activities: [], error };
  }
}
