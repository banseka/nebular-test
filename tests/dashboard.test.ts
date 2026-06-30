import { describe, expect, it } from "vitest";
import { getAdminDashboardData } from "@/lib/domain/dashboard";
import { buildPublishedProgramWhere } from "@/lib/domain/programs";
import { ProgramStatus } from "@prisma/client";

describe("dashboard domain", () => {
  describe("getAdminDashboardData", () => {
    it("returns a function that can be called", () => {
      expect(typeof getAdminDashboardData).toBe("function");
    });
  });

  describe("buildPublishedProgramWhere for dashboard", () => {
    it("returns status PUBLISHED when called with empty filters", () => {
      const where = buildPublishedProgramWhere({});
      expect(where).toEqual({ status: ProgramStatus.PUBLISHED });
    });

    it("returns status PUBLISHED when called with no arguments", () => {
      const where = buildPublishedProgramWhere();
      expect(where).toEqual({ status: ProgramStatus.PUBLISHED });
    });
  });
});
