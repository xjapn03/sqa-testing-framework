import { z } from "zod";

export const labelSchema = z.object({
  id: z.string(),
  idBoard: z.string(),
  name: z.string(),
  color: z.string(),
});

export const cardSchema = z.object({
  id: z.string(),
  name: z.string(),
  desc: z.string(),
  idList: z.string(),
  idBoard: z.string(),
  closed: z.boolean(),
  idLabels: z.array(z.string()),
  labels: z.array(labelSchema),
  url: z.string(),
  shortUrl: z.string(),
});