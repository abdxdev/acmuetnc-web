"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const FAQ_ITEMS = [
  {
    id: 1,
    question: "How many tournaments are included in Gamathon 4.0?",
    leftTitle: "5 Brackets · Dedicated Links",
    description:
      "Gamathon 4.0 runs five distinct competitive titles at UET New Campus: PUBG Mobile, Tekken 8, EA FC 25, Valorant 5v5, and Rapid Chess — each on its own registration page under /gamathon/[slug].",
  },
  {
    id: 2,
    question: "How do I apply to join ACM Student Chapter — UET-NC?",
    leftTitle: "Term 2026–27 Recruitment",
    description:
      "Head over to /join, choose your preferred wing (Tech Wing, Non-Tech Wing, Creative Media, or PR & Sponsorship), and submit your details to receive a membership pass routed directly to contact@acmuetnc.com.",
  },
  {
    id: 3,
    question: "How does JazzCash screenshot verification work for paid events?",
    leftTitle: "Treasury Verification Flow",
    description:
      "Scan the official ACM treasury JazzCash QR shown directly on the event registration form, send the exact fee, enter your Transaction ID (TID), and upload a screenshot of your JazzCash receipt for verification.",
  },
  {
    id: 4,
    question: "Can visiting students join Hackathons, Octoberfest, or Workshops?",
    leftTitle: "Open Campus Access",
    description:
      "Yes. Visiting engineering and computing students can register using the track selector on /events/spring-hackathon, /events/octoberfest-open-source, or /events/tech-workshops-series.",
  },
  {
    id: 5,
    question: "Where do sponsors and clubs download the official ACM UET-NC logo?",
    leftTitle: "Brand & Press Assets",
    description:
      "All 10 official PNG, monochrome, social plate, and SVG files plus the full .zip kit live on /logo, alongside contrast rules for dark, indigo, orange, and light placements.",
  },
];

export function OchiContactFaq() {
  const [openId, setOpenId] = useState<number | null>(FAQ_ITEMS[0].id);

  return (
    <section className="w-full bg-[#111111] text-[#F1F1F1] ochi-py">
      <h2 className="ochi-subheading ochi-px pb-10 text-[#F1F1F1]">
        A few things chapters &amp; students ask
      </h2>

      <div>
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className={`w-full flex flex-col py-3 ${idx === 0
                  ? "border-y border-[rgba(241,241,241,0.22)]"
                  : "border-b border-[rgba(241,241,241,0.22)]"
                }`}
            >
              <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between py-2.5 ochi-px gap-3">
                <div className="lg:w-1/2">
                  <p className="ochi-small font-medium font-neue text-[#A3A3A3]">
                    {item.leftTitle}
                  </p>
                </div>

                <div className="lg:w-1/2 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="ochi-paragraph font-normal font-neue text-[#F1F1F1] text-left hover:text-[#FF6B1A] transition-colors"
                  >
                    {item.question}
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className={`ochi-small font-neue uppercase shrink-0 ${isOpen
                        ? "text-[#FF6B1A]"
                        : "text-[#A3A3A3] hover:text-[#F1F1F1]"
                      }`}
                  >
                    {isOpen ? "less" : "more"}
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ ease: [0.4, 0, 0.2, 1], duration: 0.45 }}
                    className="overflow-hidden"
                  >
                    <div className="ochi-px py-4 flex">
                      <div className="hidden lg:block lg:w-1/2" />
                      <div className="lg:w-1/2 max-w-2xl">
                        <p className="ochi-small font-neue text-[#D4D4D4] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
