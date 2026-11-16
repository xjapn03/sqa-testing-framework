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

export const checkItemSchema = z.object({
  id: z.string(),
  idChecklist: z.string(),
  name: z.string(),
  nameData: z.unknown().optional(),
  pos: z.number(),
  state: z.enum(["complete", "incomplete"]),
  due: z.string().nullable().optional(),
  dueReminder: z.number().nullable().optional(),
  idMember: z.string().nullable().optional(),
});

export const checklistSchema = z.object({
  id: z.string(),
  name: z.string(),
  idBoard: z.string(),
  idCard: z.string(),
  pos: z.number(),
  checkItems: z.array(checkItemSchema),
});

export const cardChecklistsSchema = z.object({
  id: z.string(),
  idChecklists: z.array(z.string()),
});
