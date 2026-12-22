import type { Response } from "express";

/** Page numbers that go with a list */
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Every successful answer has the same shape: { success, message, data, meta? } */
export function sendResponse<T>(
  res: Response,
  { status = 200, message, data, meta }: { status?: number; message: string; data: T; meta?: PageMeta },
) {
  res.status(status).json({ success: true, message, data, meta });
}
