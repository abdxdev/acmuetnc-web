"use client";

import { ProjectCard, type OchiProjectItem } from "./project-card";
import { RoundButton } from "./rounded-button";

const FEATURED_EVENT_CARDS: OchiProjectItem[] = [
  {
    id: 1,
    title: "GAMATHON 4.0",
    label: "GAMATHON 4.0 ARENA",
    href: "/gamathon",
    image: "/gallery/Gamathon_33.webp",
    alt: "ACM UET-NC Gamathon official winners and participants",
    align: "left",
    tags: [
      { title: "gamathon 4.0", href: "/gamathon" },
      { title: "5 brackets", href: "/gamathon#brackets" },
      { title: "register now", href: "/gamathon#brackets" },
    ],
  },
  {
    id: 2,
    title: "HACKATHON",
    label: "SPRING HACKATHON 2026",
    href: "/events/spring-hackathon",
    image: "/gallery/Codek_11.webp",
    alt: "ACM UET-NC CodeK and Hackathon winners outside Computer Science department",
    align: "right",
    tags: [
      { title: "24-hour sprint", href: "/events/spring-hackathon" },
      { title: "register link", href: "/events/spring-hackathon" },
    ],
  },
  {
    id: 3,
    title: "OCTOBERFEST",
    label: "OCTOBERFEST OPEN-SOURCE",
    href: "/events/octoberfest-open-source",
    image: "/gallery/Hacktoberfest_05.webp",
    alt: "ACM UET-NC Hacktoberfest Hack Day official stage session",
    align: "left",
    tags: [
      { title: "open source", href: "/events/octoberfest-open-source" },
      { title: "git & pr lab", href: "/events/octoberfest-open-source" },
    ],
  },
  {
    id: 4,
    title: "WORKSHOPS",
    label: "TECH WING WORKSHOPS",
    href: "/events/tech-workshops-series",
    image: "/gallery/Inauguration_03.webp",
    alt: "ACM UET-NC Advanced Computing Lab and Tech Wing hands-on workshop",
    align: "right",
    tags: [
      { title: "hands-on labs", href: "/events/tech-workshops-series" },
      { title: "all programs", href: "/events" },
    ],
  },
];

export function OchiFeaturedEvents() {
  return (
    <section className="w-full bg-[#111111] text-[#F1F1F1] rounded-t-[20px] ochi-py overflow-x-clip">
      <h2 className="ochi-subheading ochi-px pb-10 border-b border-[rgba(241,241,241,0.22)] text-[#F1F1F1]">
        Featured events
      </h2>

      <div className="ochi-px pt-12 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-14">
        {FEATURED_EVENT_CARDS.map((item) => (
          <ProjectCard key={item.id} item={item} />
        ))}
      </div>

      <div className="w-full flex justify-center mt-16 ochi-px">
        <RoundButton href="/events" title="view all events" variant="light" />
      </div>
    </section>
  );
}
