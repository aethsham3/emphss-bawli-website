import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, desc, eq, gt } from "drizzle-orm";
import * as schema from "./schema";

const enquiryShape = z.object({
  id: z.number(),
  studentName: z.string(),
  classApplying: z.string(),
  parentName: z.string(),
  phone: z.string(),
  message: z.string(),
  status: z.enum(["new", "contacted", "done"]),
  createdAt: z.string(),
});

const noticeShape = z.object({
  id: z.number(),
  title: z.string(),
  body: z.string(),
  pinned: z.boolean(),
  createdAt: z.string(),
});

function requireOwner(ctx: Ctx) {
  if (!ctx.viewer?.isOwner) {
    throw new Error("Only the school owner can do this.");
  }
}

export const Actions = {
  listNotices: defineAction({
    description: "Lists published school notices, pinned first, newest first.",
    request: z.object({}),
    response: z.object({ notices: z.array(noticeShape) }),
    async handler(ctx) {
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.notices)
        .orderBy(desc(schema.notices.pinned), desc(schema.notices.id))
        .limit(50);
      return {
        notices: rows.map((r) => ({
          id: r.id,
          title: r.title,
          body: r.body,
          pinned: r.pinned === 1,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  submitEnquiry: defineAction({
    description:
      "Saves an admission enquiry from a parent (student name, class applying for, parent name, phone, optional message) for the school office to follow up.",
    request: z.object({
      studentName: z.string().trim().min(1, "Student name is required").max(80),
      classApplying: z.string().trim().min(1, "Class is required").max(30),
      parentName: z.string().trim().min(1, "Parent name is required").max(80),
      phone: z
        .string()
        .trim()
        .min(10, "Enter a valid phone number")
        .max(15)
        .regex(/^[+0-9][0-9\s-]*$/, "Enter a valid phone number"),
      message: z.string().trim().max(500).default(""),
      consent: z.boolean().refine((v) => v, "Please tick the consent box so the school can call you back."),
      // Honeypot: real parents never fill this hidden field; bots do.
      website: z.string().max(200).default(""),
    }),
    response: z.object({ id: z.number(), reference: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.website.trim()) {
        // Silently drop bot submissions without saving anything.
        return { id: 0, reference: "" };
      }
      // Rate limit: max 3 enquiries per phone number per 10 minutes.
      const since = new Date(Date.now() - 10 * 60 * 1000);
      const recent = await db
        .select({ id: schema.enquiries.id })
        .from(schema.enquiries)
        .where(and(eq(schema.enquiries.phone, args.phone), gt(schema.enquiries.createdAt, since)))
        .limit(4);
      if (recent.length >= 3) {
        throw new Error("You have already sent a few enquiries. The school office will call you back soon — or call +91 97979 68278.");
      }
      const [row] = await db
        .insert(schema.enquiries)
        .values({
          studentName: args.studentName,
          classApplying: args.classApplying,
          parentName: args.parentName,
          phone: args.phone,
          message: args.message,
        })
        .returning({ id: schema.enquiries.id });
      if (!row) throw new Error("Could not save the enquiry. Please try again.");
      ctx.invalidateQueries();
      return { id: row.id, reference: `EMPHSS-2026-${String(row.id).padStart(4, "0")}` };
    },
  }),

  getSettings: defineAction({
    description: "Returns public site settings, including the admissions year shown across the website.",
    request: z.object({}),
    response: z.object({ admissionsYear: z.string() }),
    async handler(ctx) {
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.settings)
        .where(eq(schema.settings.key, "admissions_year"))
        .limit(1);
      return { admissionsYear: rows[0]?.value || "2026–27" };
    },
  }),

  updateAdmissionsYear: defineAction({
    description: "Owner-only: updates the admissions year shown across the website (for example 2026–27).",
    request: z.object({
      admissionsYear: z.string().trim().min(4).max(12),
    }),
    response: z.object({ ok: z.boolean(), admissionsYear: z.string() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.settings)
        .values({ key: "admissions_year", value: args.admissionsYear })
        .onConflictDoUpdate({ target: schema.settings.key, set: { value: args.admissionsYear } });
      ctx.invalidateQueries();
      return { ok: true, admissionsYear: args.admissionsYear };
    },
  }),

  adminData: defineAction({
    description:
      "Owner-only: returns whether the viewer is the school owner and, if so, all admission enquiries newest first.",
    request: z.object({}),
    response: z.object({
      isOwner: z.boolean(),
      enquiries: z.array(enquiryShape),
    }),
    async handler(ctx) {
      if (!ctx.viewer?.isOwner) return { isOwner: false, enquiries: [] };
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.enquiries)
        .orderBy(desc(schema.enquiries.id))
        .limit(200);
      return {
        isOwner: true,
        enquiries: rows.map((r) => ({
          id: r.id,
          studentName: r.studentName,
          classApplying: r.classApplying,
          parentName: r.parentName,
          phone: r.phone,
          message: r.message,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  updateEnquiryStatus: defineAction({
    description: "Owner-only: marks an admission enquiry as new, contacted, or done.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["new", "contacted", "done"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx
        .db<typeof schema>()
        .update(schema.enquiries)
        .set({ status: args.status })
        .where(eq(schema.enquiries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteEnquiry: defineAction({
    description: "Owner-only: deletes an admission enquiry.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx
        .db<typeof schema>()
        .delete(schema.enquiries)
        .where(eq(schema.enquiries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addNotice: defineAction({
    description: "Owner-only: publishes a school notice shown in the Notices section.",
    request: z.object({
      title: z.string().trim().min(1, "Notice title is required").max(120),
      body: z.string().trim().min(1, "Notice details are required").max(1000),
      pinned: z.boolean().default(false),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const [row] = await ctx
        .db<typeof schema>()
        .insert(schema.notices)
        .values({ title: args.title, body: args.body, pinned: args.pinned ? 1 : 0 })
        .returning({ id: schema.notices.id });
      if (!row) throw new Error("Could not publish the notice.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteNotice: defineAction({
    description: "Owner-only: deletes a published school notice.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx
        .db<typeof schema>()
        .delete(schema.notices)
        .where(eq(schema.notices.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
