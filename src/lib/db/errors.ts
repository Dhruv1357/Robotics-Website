import { Prisma } from "@prisma/client";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";

export function mapPrismaError(
  error: unknown,
  messages: {
    unique?: string;
    foreignKey?: string;
    notFound?: string;
  } = {}
): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2034") {
      throw new ConflictError("The record changed concurrently. Refresh and try again.");
    }
    if (error.code === "P2002") {
      throw new ConflictError(
        messages.unique || "A record with this unique identifier already exists."
      );
    }
    if (error.code === "P2003") {
      throw new ValidationError(
        messages.foreignKey || "Referenced record does not exist or cannot be modified."
      );
    }
    if (error.code === "P2025") {
      throw new NotFoundError(
        messages.notFound || "The requested record was not found."
      );
    }
  }
  throw error;
}
