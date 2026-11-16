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

export const customFieldSchema = z.object({
  id: z.string(),
  idModel: z.string(),
  modelType: z.string(),
  name: z.string(),
  type: z.string(),
  pos : z.number().optional(),
  opcions : z.array(z.any()).optional(),
})

export const listSchema = z.object({
  id: z.string(),
  name: z.string(),
  closed: z.boolean(),
  idBoard: z.string(),
  pos: z.number(),
});