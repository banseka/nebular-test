import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8");

describe("prisma schema", () => {
  it("defines required enums", () => {
    expect(schema).toContain("enum Role");
    expect(schema).toContain("STUDENT");
    expect(schema).toContain("COACH");
    expect(schema).toContain("ADMIN");
    expect(schema).toContain("enum Domain");
    expect(schema).toContain("enum Difficulty");
    expect(schema).toContain("enum ProgramStatus");
    expect(schema).toContain("enum CohortStatus");
  });

  it("defines required unique constraints", () => {
    expect(schema).toContain("email                  String                  @unique");
    expect(schema).toContain("@@unique([studentId, cohortId])");
    expect(schema).toContain("@@unique([cohortId, order])");
    expect(schema).toContain("@@unique([explorationId, studentId])");
  });
});
