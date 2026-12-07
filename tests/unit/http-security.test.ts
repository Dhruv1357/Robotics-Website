import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/http/csrf";
import {
  ForbiddenError,
  toErrorResponse,
  UnauthorizedError,
} from "@/lib/errors";

describe("HTTP Origin & Error Response Handling", () => {
  it("allows matching Origin and Host", () => {
    const req = new NextRequest("https://robotics.college.edu/api/auth/session", {
      method: "POST",
      headers: {
        origin: "https://robotics.college.edu",
        host: "robotics.college.edu",
      },
    });
    expect(() => assertSameOrigin(req)).not.toThrow();
  });

  it("rejects mismatched Origin and Host", () => {
    const req = new NextRequest("https://robotics.college.edu/api/auth/session", {
      method: "POST",
      headers: {
        origin: "https://evil.example.com",
        host: "robotics.college.edu",
      },
    });
    expect(() => assertSameOrigin(req)).toThrow(ForbiddenError);
  });

  it("formats AppError subclasses cleanly without leaking stack traces", async () => {
    const res = toErrorResponse(new UnauthorizedError("Session expired."));
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({
      error: {
        code: "UNAUTHORIZED",
        message: "Session expired.",
      },
    });
  });
});
