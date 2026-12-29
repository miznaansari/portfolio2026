"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { ArrowUpRight, Plus, Trash2 } from "lucide-react";
import { useConsole } from "./Console";
import { Switch } from "./fields";
import { send } from "./send";

const month = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) : "";

export default function ProjectList({ initial }) {
  const { admin } = useConsole();
  const [projects, setProjects] = useState(initial);
  const change = (id, next) =>
    setProjects((prev) => (next ? prev.map((p) => (p.id === id ? next : p)) : prev.filter((p) => p.id !== id)));

  const rows = (list) => (
    <ul className="mt-5">
      {list.map((project) => (
        <Row key={project.id} project={project} onChange={change} />
      ))}
    </ul>
  );
  const home = projects.filter((p) => p.art);
  const added = projects.filter((p) => !p.art);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h1 className="text-[clamp(40px,5.4vw,80px)] font-extrabold leading-[0.95]">Projects</h1>
        {admin.canEdit && (
          <Link href="/admin/projects/add" className="btn-violet">
            <Plus size={18} aria-hidden="true" /> Add project
          </Link>
        )}
      </div>

      {home.length > 0 && (
        <section className="mt-12">
          <h2 className="text-[17px] font-semibold tracking-normal text-soft">On the home page, each with its own scroll scene</h2>
          {rows(home)}
        </section>
      )}
      <section className="mt-14">
        <h2 className="text-[17px] font-semibold tracking-normal text-soft">Only on the Projects page</h2>
        {added.length ? rows(added) : <p className="mt-3 text-[16px] text-muted">Projects you add will show up here.</p>}
      </section>
    </>
  );
}

function Row({ project, onChange }) {
  const { admin, say, ask } = useConsole();
  const [busy, setBusy] = useState(false);

  const run = async (task, done) => {
    setBusy(true);
    try {
      await task();
      say(done);
    } catch (error) {
      say(error.message, { bad: true });
      setBusy(false);
      return;
    }
    setBusy(false);
  };
  const publish = (isPublished) =>
    run(
      async () => onChange(project.id, (await send(`projects?id=${project.id}`, { method: "PATCH", body: { isPublished } })).project),
      isPublished ? `${project.title} is on the site.` : `${project.title} is hidden from the site.`
    );
  const remove = async () => {
    const sure = await ask({
      title: `Delete ${project.title}?`,
      text: "It leaves the site and cannot be brought back. To take it off for a while, hide it instead.",
      yes: "Delete project",
    });
    if (!sure) return;
    run(async () => {
      await send(`projects?id=${project.id}`, { method: "DELETE" });
      onChange(project.id, null);
    }, `${project.title} is deleted.`);
  };

  return (
    <li className="group relative grid grid-cols-[88px_1fr] items-center gap-x-5 border-t border-line py-4 wide:grid-cols-[128px_1fr_auto_auto] wide:gap-x-8">
      <div className={clsx("aspect-video overflow-hidden bg-surface transition-opacity", !project.isPublished && "opacity-40")}>
        {project.art ? (
          <Image src={project.art} alt="" width={256} height={144} className="h-full w-full object-cover" />
        ) : (
          project.thumbnail && <img src={project.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="min-w-0">
        <h3 className="text-[clamp(20px,2.2vw,34px)] font-bold leading-[1.08]">
          {/* The whole row opens the editor; the buttons sit above this link. */}
          <Link
            href={`/admin/projects/${project.id}`}
            className={clsx(
              "transition-colors before:absolute before:inset-0 group-hover:text-violet-pale",
              !project.isPublished && "text-muted"
            )}
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-1 text-[15px] text-muted">{project.shortDesc || project.category}</p>
      </div>
      <p className="hidden w-[150px] text-[15px] text-muted wide:block">{month(project.completedAt)}</p>
      <div className="relative col-start-2 mt-1 flex items-center gap-2 justify-self-start wide:col-start-auto wide:mt-0">
        <Switch
          on={project.isPublished}
          onChange={publish}
          busy={busy}
          disabled={!admin.canEdit}
          label={
            <>
              <span className="sr-only">{project.title}: </span>
              {project.isPublished ? "On the site" : "Hidden"}
            </>
          }
          labelClass="w-[88px] text-soft"
        />
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-icon"
            aria-label={`Open ${project.title} (new tab)`}
            title="Open live project"
          >
            <ArrowUpRight size={20} aria-hidden="true" />
          </a>
        )}
        {!project.art && admin.canEdit && (
          <button type="button" onClick={remove} disabled={busy} data-danger="" className="btn-icon" aria-label={`Delete ${project.title}`} title="Delete">
            <Trash2 size={19} aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
}
