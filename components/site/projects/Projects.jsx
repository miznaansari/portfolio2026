"use client";

import { useEffect } from "react";
import { projects } from "@/lib/portfolio-data";
import AlienMailStage from "./AlienMailStage";
import ChatStage from "./ChatStage";
import EkmcStage from "./EkmcStage";
import MonthlyMoneyStage from "./MonthlyMoneyStage";
import ProjectChapter from "./ProjectChapter";
import ProjectRail from "./ProjectRail";
import ShieldKingStage from "./ShieldKingStage";
import SpotifyStage from "./SpotifyStage";
import { chapters } from "./chapters";

// `strips` is how the opening art breaks apart, once the art has been generated.
const SCENES = {
  monthlymoney: {
    Stage: MonthlyMoneyStage,
    layout: "right",
    opening: ["Monthly", "Money"],
    strips: { axis: "col", count: 5, exit: { yPercent: 100, stagger: { amount: 0.06, from: "end" } } },
  },
  shieldking: {
    Stage: ShieldKingStage,
    layout: "top",
    opening: ["Shield", "King"],
    strips: { axis: "row", count: 7, exit: { xPercent: 100, stagger: { amount: 0.06, from: "center" } } },
  },
  alienmail: {
    Stage: AlienMailStage,
    layout: "bottom",
    opening: ["Alien", "Mail"],
    strips: { axis: "row", count: 12, exit: { xPercent: (i) => (i % 2 ? 100 : -100), stagger: { amount: 0.06, from: "random" } } },
  },
  spotify: {
    Stage: SpotifyStage,
    layout: "over",
    opening: ["Spotify", "Clone"],
    strips: { axis: "col", count: 24, exit: { scaleY: 0, stagger: { amount: 0.07, from: "center" } } },
  },
  ekmc: {
    Stage: EkmcStage,
    layout: "left",
    opening: ["EKMC"],
    strips: { axis: "col", count: 8, exit: { yPercent: -100, stagger: { amount: 0.07 } } },
  },
  chatwithfriend: {
    Stage: ChatStage,
    layout: "right",
    opening: ["ChatWith", "Friend"],
    strips: { axis: "col", count: 2, exit: { xPercent: (i) => (i ? 100 : -100) } },
  },
};

export default function Projects({ art, portraits }) {
  useEffect(() => () => chapters.setActive(null), []);

  return (
    <>
      <section id="projects" aria-label="Projects">
        {projects.map((project, i) => (
          <ProjectChapter
            key={project.id}
            project={project}
            hasArt={art.includes(project.id)}
            hasPortrait={portraits.includes(project.id)}
            isFirst={i === 0}
            isLast={i === projects.length - 1}
            {...SCENES[project.id]}
          />
        ))}
      </section>
      <ProjectRail />
    </>
  );
}
