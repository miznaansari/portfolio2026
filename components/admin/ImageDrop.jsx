"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { ImagePlus, Loader2 } from "lucide-react";
import { useConsole } from "./Console";
import { send } from "./send";

const WIDEST = 1600;

// The site shows it at 520px, so a phone photo is resized here before it is sent.
async function shrink(file) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, WIDEST / picture.width);
  const canvas = Object.assign(document.createElement("canvas"), {
    width: Math.round(picture.width * scale),
    height: Math.round(picture.height * scale),
  });
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
  return new File([blob], "image.webp", { type: blob.type });
}

export default function ImageDrop({ editor }) {
  const { admin, say } = useConsole();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const src = editor.values.thumbnail;

  const take = async (file) => {
    if (!file) return;
    if (!admin.canEdit) {
      say("The demo account cannot upload images.", { bad: true });
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.append(
        "file",
        await shrink(file).catch(() => {
          throw new Error("This file could not be read as an image. Use a JPG, PNG or WebP.");
        })
      );
      editor.set("thumbnail", (await send("upload", { body })).url);
    } catch (error) {
      say(error.message, { bad: true });
    }
    setBusy(false);
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          take(event.dataTransfer.files[0]);
        }}
        aria-label={src ? "Replace the image" : "Add an image"}
        className={clsx(
          "relative grid aspect-video w-full place-items-center overflow-hidden bg-surface transition-colors",
          !src && "border border-dashed",
          over ? "border-violet bg-[#1c1a21]" : "border-[#4a4653] hover:border-soft"
        )}
      >
        {src && <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        {(!src || busy || over) && (
          <span className="relative flex flex-col items-center gap-3 bg-surface/90 px-6 py-4 text-[15px] text-soft">
            {busy ? <Loader2 size={24} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={24} aria-hidden="true" />}
            {busy ? "Uploading" : "Drop a wide image here, or click to pick one"}
          </span>
        )}
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(event) => {
        take(event.target.files[0]);
        event.target.value = "";
      }} />
      {src && !busy && (
        <div className="mt-1 flex gap-7">
          <button type="button" onClick={() => input.current.click()} className="btn-text">
            Replace
          </button>
          <button type="button" onClick={() => editor.set("thumbnail", "")} className="btn-text">
            Remove
          </button>
        </div>
      )}
    </div>
  );
}
