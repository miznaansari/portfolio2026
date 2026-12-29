"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { makeSlug, readProject } from "@/lib/admin-fields";
import { useConsole } from "./Console";
import ImageDrop from "./ImageDrop";
import { BackLink, Field, Month, SaveBar, Switch, Tags, Words, useEditor } from "./fields";
import { send } from "./send";
import { TECH } from "./tech";

const EMPTY = { techStack: [], isPublished: true, isFeatured: false };
const TEXTS = ["title", "slug", "shortDesc", "description", "category", "liveUrl", "githubUrl", "thumbnail", "organization"];

const toForm = (project) => ({
  ...Object.fromEntries(TEXTS.map((name) => [name, project[name] ?? ""])),
  techStack: project.techStack,
  completedAt: project.completedAt?.slice(0, 7) ?? "",
  isFeatured: project.isFeatured,
  isPublished: project.isPublished,
});

// The form is laid out like the opened project on the site: what you type is what shows.
export default function ProjectEditor({ project }) {
  const router = useRouter();
  const { say, setUnsaved } = useConsole();
  const isNew = !project;
  const onHome = Boolean(project?.art);
  const limits = project?.limits ?? { title: 60, shortDesc: 100, description: 900 };

  const editor = useEditor({
    start: () => toForm(project ?? EMPTY),
    check: (values) => readProject(values, { limits: project?.limits }),
    save: async (values) => {
      if (isNew) {
        await send("projects", { body: values });
        setUnsaved(false);
        router.push("/admin/projects");
        say(values.isPublished ? `${values.title} is on the site.` : `${values.title} is saved, and hidden from the site.`);
      } else {
        await send(`projects?id=${project.id}`, { method: "PATCH", body: values });
        say(values.isPublished ? "Saved. The site shows it now." : "Saved. This project is hidden from the site.");
      }
    },
  });
  const { values, set, setValues, errors } = editor;

  const live = (
    <LiveLink
      editor={editor}
      onFill={(fields) =>
        setValues((prev) => ({
          ...prev,
          ...fields,
          slug: isNew ? makeSlug(fields.title) : prev.slug,
        }))
      }
    />
  );

  return (
    <>
      <h1 className="sr-only">{isNew ? "New project" : `Edit ${project.title}`}</h1>
      <BackLink href="/admin/projects">Projects</BackLink>

      <div className="mt-6 grid gap-x-[6vw] gap-y-14 pb-10 wide:mt-8 wide:grid-cols-[7fr_5fr]">
        <div className="min-w-0 space-y-9">
          {isNew && live}
          <Words
            editor={{
              ...editor,
              // A new project's web address name follows its title until it is typed by hand.
              set: (name, value) => {
                if (isNew && values.slug === makeSlug(values.title)) set("slug", makeSlug(value));
                set(name, value);
              },
            }}
            name="title"
            label="Name"
            limit={limits.title}
            single
            placeholder="Project name"
            className="text-[clamp(40px,5.6vw,88px)] font-extrabold leading-[1] tracking-[-0.05em]"
          />
          <Words
            editor={editor}
            name="shortDesc"
            label="One-line summary"
            limit={limits.shortDesc}
            single
            placeholder="What it is, in a few words"
            className="text-[18px] font-semibold text-violet-pale wide:text-[20px]"
          />
          <Words
            editor={editor}
            name="description"
            label="Description"
            limit={limits.description}
            placeholder="What it does, and what you built"
            className="text-[17px] leading-relaxed text-soft"
          />
          <Tags editor={editor} name="techStack" label="Built with" suggestions={TECH} placeholder="Add a technology" />
          {!isNew && live}
          <Words editor={editor} name="githubUrl" label="Code link (optional)" single placeholder="https://github.com/…" className="text-[17px]" />
        </div>

        <div className="min-w-0 space-y-9">
          {onHome ? (
            <div>
              <Image src={project.art} alt="" width={960} height={540} sizes="(min-width: 900px) 40vw, 100vw" className="aspect-video w-full object-cover" />
              <p className="mt-3 text-[14px] leading-relaxed text-muted">
                The art and the scroll scene of this project are part of the site&apos;s code. All the text can be changed here.
              </p>
            </div>
          ) : (
            <ImageDrop editor={editor} />
          )}
          <Words editor={editor} name="category" label="Category" single placeholder="Full Stack / E-Commerce" className="text-[17px]" />
          <Month editor={editor} name="completedAt" label="Finished" />
          <Words editor={editor} name="organization" label="Built for (optional)" single placeholder="Company or client" className="text-[17px]" />
          {!onHome && (
            <>
              <Field name="slug" label="Short name for its web address" error={errors.slug}>
                <input
                  id="f-slug"
                  value={values.slug}
                  onChange={(event) => set("slug", event.target.value)}
                  aria-invalid={errors.slug ? "true" : undefined}
                  aria-describedby={errors.slug ? "f-slug-note" : undefined}
                  className="inplace font-mono text-[15px]"
                />
              </Field>
              <Switch
                on={values.isFeatured}
                onChange={(value) => set("isFeatured", value)}
                label="List it before the other added projects"
                labelClass="text-soft"
              />
            </>
          )}
        </div>
      </div>

      <SaveBar editor={editor} isNew={isNew} noun="project" />
    </>
  );
}

function LiveLink({ editor, onFill }) {
  const { admin, say } = useConsole();
  const [busy, setBusy] = useState(false);

  const fill = async () => {
    setBusy(true);
    try {
      const { fields } = await send("ai", { body: { link: editor.values.liveUrl } });
      onFill(fields);
      say("Filled in from the site. Check it before you save.");
    } catch (error) {
      say(error.message, { bad: true });
    }
    setBusy(false);
  };

  return (
    <div>
      <Words editor={editor} name="liveUrl" label="Live link" single placeholder="https://" className="text-[17px]" />
      <button type="button" onClick={fill} disabled={busy || !admin.canEdit || !editor.values.liveUrl.trim()} className="btn-text mt-1">
        {busy ? <Loader2 size={17} className="animate-spin" aria-hidden="true" /> : <Sparkles size={17} aria-hidden="true" />}
        {busy ? "Reading the site" : "Write the text from this site with AI"}
      </button>
    </div>
  );
}
