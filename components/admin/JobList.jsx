"use client";

import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { Plus, Trash2 } from "lucide-react";
import { useConsole } from "./Console";
import { Switch } from "./fields";
import { send } from "./send";

const month = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export default function JobList({ initial }) {
  const { admin, say, ask } = useConsole();
  const [jobs, setJobs] = useState(initial);
  const [busy, setBusy] = useState(null);

  const run = async (id, task, done) => {
    setBusy(id);
    try {
      await task();
      say(done);
    } catch (error) {
      say(error.message, { bad: true });
    }
    setBusy(null);
  };
  const publish = (job, isPublished) =>
    run(
      job.id,
      async () => {
        const { job: next } = await send(`experience?id=${job.id}`, { method: "PATCH", body: { isPublished } });
        setJobs((prev) => prev.map((other) => (other.id === job.id ? next : other)));
      },
      isPublished ? `${job.role} is on the site.` : `${job.role} is hidden from the site.`
    );
  const remove = async (job) => {
    const sure = await ask({
      title: `Delete ${job.role} at ${job.company}?`,
      text: "It leaves the site and cannot be brought back. To take it off for a while, hide it instead.",
      yes: "Delete role",
    });
    if (!sure) return;
    run(
      job.id,
      async () => {
        await send(`experience?id=${job.id}`, { method: "DELETE" });
        setJobs((prev) => prev.filter((other) => other.id !== job.id));
      },
      `${job.role} is deleted.`
    );
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h1 className="text-[clamp(40px,5.4vw,80px)] font-extrabold leading-[0.95]">Experience</h1>
        {admin.canEdit && (
          <Link href="/admin/experience/add" className="btn-violet">
            <Plus size={18} aria-hidden="true" /> Add role
          </Link>
        )}
      </div>

      {jobs.length === 0 && <p className="mt-10 text-[17px] text-soft">No roles yet. Add your first one.</p>}

      {/* Oldest first, like the timeline on the site. */}
      <ol className="mt-12 border-l-[3px] border-violet">
        {jobs.map((job) => (
          <li key={job.id} className="group relative pb-14 pl-7 last:pb-2 wide:pl-12">
            <p className={clsx("text-[15px]", job.isPublished ? "text-violet-pale" : "text-muted")}>
              {month(job.startDate)} – {job.isCurrent || !job.endDate ? "Present" : month(job.endDate)}
            </p>
            <h2 className="mt-2 text-[clamp(26px,3.4vw,52px)] font-bold leading-[1.04]">
              <Link
                href={`/admin/experience/${job.id}`}
                className={clsx(
                  "transition-colors before:absolute before:inset-0 group-hover:text-violet-pale",
                  !job.isPublished && "text-muted"
                )}
              >
                {job.role}
              </Link>
            </h2>
            <p className="mt-2 text-[16px] text-soft">
              {job.company}
              {job.employmentType ? `, ${job.employmentType.toLowerCase()}` : ""}
            </p>
            <div className="relative mt-3 flex w-fit items-center gap-2">
              <Switch
                on={job.isPublished}
                onChange={(value) => publish(job, value)}
                busy={busy === job.id}
                disabled={!admin.canEdit}
                label={
                  <>
                    <span className="sr-only">{job.role}: </span>
                    {job.isPublished ? "On the site" : "Hidden"}
                  </>
                }
                labelClass="w-[88px] text-soft"
              />
              {!job.builtIn && admin.canEdit && (
                <button
                  type="button"
                  onClick={() => remove(job)}
                  disabled={busy === job.id}
                  data-danger=""
                  className="btn-icon"
                  aria-label={`Delete ${job.role}`}
                  title="Delete"
                >
                  <Trash2 size={19} aria-hidden="true" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
