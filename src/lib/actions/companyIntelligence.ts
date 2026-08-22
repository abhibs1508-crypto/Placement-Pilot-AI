"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  getCompanyIntelligence,
  simulateDreamCompany,
  compareCompanies,
} from "@/lib/services/companyIntelligence";

export async function getCompanyIntelligenceAction() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const data = await getCompanyIntelligence(session.user.id);
    if (data && "success" in data && data.success === false) {
      return data;
    }
    return { success: true, data };
  } catch (error: any) {
    console.error("[Company Intelligence Action Error] Fetch failed:", error);
    return {
      success: false,
      error: error.message || "Failed to load company intelligence.",
    };
  }
}

export async function simulateDreamCompanyAction(companyName: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!companyName || companyName.trim().length === 0) {
      return { success: false, error: "Company name is required." };
    }

    const data = await simulateDreamCompany(session.user.id, companyName);
    if (data && "success" in data && data.success === false) {
      return data;
    }
    revalidatePath("/dashboard/dream-company");
    revalidatePath("/dashboard/company-readiness");
    return { success: true, data };
  } catch (error: any) {
    console.error("[Dream Company Action Error] Simulation failed:", error);
    return {
      success: false,
      error: error.message || "Failed to simulate dream company roadmap.",
    };
  }
}

export async function compareCompaniesAction(companyA: string, companyB: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!companyA || !companyB) {
      return { success: false, error: "Please select two companies to compare." };
    }

    const data = await compareCompanies(session.user.id, companyA, companyB);
    if (data && "success" in data && data.success === false) {
      return data;
    }
    revalidatePath("/dashboard/company-comparison");
    return { success: true, data };
  } catch (error: any) {
    console.error("[Company Battle Action Error] Comparison failed:", error);
    return {
      success: false,
      error: error.message || "Failed to compare companies.",
    };
  }
}
