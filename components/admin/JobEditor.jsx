"use client";

import { useRouter } from "next/navigation";
import { readJob } from "@/lib/admin-fields";
import { useConsole } from "./Console";
import { BackLink, Field, Month, Points, SaveBar, Switch, Tags, Words, useEditor } from "./fields";
import { send } from "./send";
import { TECH } from "./tech";

const TYPES = ["Full-Time", "Internship", "Part-Time", "Contract", "Freelance"];
const EMPTY = { points: [], techStack: [], employmentType: "Full-Time", isCurrent: false, isPublished: true };

const toForm = (job) => ({
  role: job.role ?? "",
  company: job.company ?? "",
  employmentType: job.employmentType ?? "Full-Time",
  startDate: job.startDate?.slice(0, 7) ?? "",
  endDate: job.endDate?.slice(0, 7) ?? "",
  isCurrent: job.isCurrent,
  points: job.points,
  techStack: job.techStack,
  isPublished: job.isPublished,
});

export default function JobEditor({ job }) {
  const router = useRouter();
  const { say, setUnsaved } = useConsole();
  const isNew = !job;

  const editor = useEditor({
    start: () => toForm(job ?? EMPTY),
    check: (values) => readJob(values),
    save: async (values) => {
      if (isNew) {
        await send("experience", { body: values });
        setUnsaved(false);
        router.push("/admin/experience");
        say(values.isPublished ? `${values.role} is on the site.` : `${values.role} is saved, and hidden from the site.`);
      } else {
        await send(`experience?id=${job.id}`, { method: "PATCH", body: values });
        say(values.isPublished ? "Saved. The site shows it now." : "Saved. This role is hidden from the site.");
      }
    },
  });
  const { values, set } = editor;
  const types = TYPES.includes(values.employmentType) ? TYPES : [values.employmentType, ...TYPES];

  return (
    <>
      <h1 className="sr-only">{isNew ? "New role" : `Edit ${job.role}`}</h1>
      <BackLink href="/admin/experience">Experience</BackLink>

      <div className="mt-6 grid gap-x-[6vw] gap-y-14 pb-10 wide:mt-8 wide:grid-cols-[7fr_5fr]">
        <div className="min-w-0 space-y-9">
          <Words
            editor={editor}
            name="role"
            label="Role"
            limit={60}
            single
            placeholder="Your role"
            className="text-[clamp(36px,4.6vw,72px)] font-bold leading-[1.02] tracking-[-0.04em]"
          />
          <Words editor={editor} name="company" label="Company" limit={80} single placeholder="Company name" className="text-[19px] text-soft" />
          <Points editor={editor} name="points" label="What you did" placeholder="Built the ordering app with Next.js" />
          <Tags editor={editor} name="techStack" label="Built with" suggestions={TECH} placeholder="Add a technology" />
        </div>

        <div className="min-w-0 space-y-9">
          <Month editor={editor} name="startDate" label="Started" />
          <div>
            <Month editor={editor} name="endDate" label="Ended" disabled={values.isCurrent} />
            <Switch
              on={values.isCurrent}
              onChange={(value) => {
                set("isCurrent", value);
                if (value) set("endDate", "");
              }}
              label="I work here now"
              className="mt-3"
              labelClass="text-soft"
            />
          </div>
          <Field name="employmentType" label="Type">
            <select
              id="f-employmentType"
              value={values.employmentType}
              onChange={(event) => set("employmentType", event.target.value)}
              className="inplace text-[17px]"
            >
              {types.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <SaveBar editor={editor} isNew={isNew} noun="role" />
    </>
  );
}
