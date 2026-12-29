"use client";

export default function ConsoleError({ reset }) {
  return (
    <div className="py-[12vh]">
      <h1 className="text-[clamp(36px,5vw,72px)] font-extrabold leading-[0.98]">This page did not load</h1>
      <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-soft">
        The database did not answer. Nothing was changed. Try again in a moment.
      </p>
      <button type="button" onClick={reset} className="btn-violet mt-8">
        Try again
      </button>
    </div>
  );
}
