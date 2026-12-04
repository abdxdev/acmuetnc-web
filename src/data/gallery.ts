export interface EventGallery {
  id: string;
  name: string;
  coverImage: string;
  images: string[];
}

function range(prefix: string, start: number, end: number, skip: number[] = []): string[] {
  const result: string[] = [];
  for (let i = start; i <= end; i++) {
    if (skip.includes(i)) continue;
    const num = String(i).padStart(2, "0");
    result.push(`/gallery/${prefix}_${num}.webp`);
  }
  return result;
}

export const EVENT_GALLERIES: EventGallery[] = [
  {
    id: "gamathon",
    name: "Gamathon",
    coverImage: "/gallery/Gamathon_33.webp",
    images: range("Gamathon", 1, 35),
  },
  {
    id: "codek",
    name: "CodeK",
    coverImage: "/gallery/Codek_11.webp",
    images: range("Codek", 1, 23),
  },
  {
    id: "hacktoberfest",
    name: "Hacktoberfest",
    coverImage: "/gallery/Hacktoberfest_05.webp",
    images: range("Hacktoberfest", 1, 7, [6]),
  },
  {
    id: "industry-visit",
    name: "Industry Visit",
    coverImage: "/gallery/IndustryVisit_01.webp",
    images: range("IndustryVisit", 1, 27),
  },
  {
    id: "conference",
    name: "Conference",
    coverImage: "/gallery/Conference_04.webp",
    images: range("Conference", 1, 8),
  },
  {
    id: "seminar",
    name: "Seminar",
    coverImage: "/gallery/Seminar_07.webp",
    images: range("Seminar", 1, 10),
  },
  {
    id: "inauguration",
    name: "Inauguration",
    coverImage: "/gallery/Inauguration_01.webp",
    images: range("Inauguration", 1, 4),
  },
  {
    id: "orientation",
    name: "Orientation",
    coverImage: "/gallery/Orientation_14.webp",
    images: range("Orientation", 1, 19, [9]),
  },
  {
    id: "recruitment",
    name: "Recruitment",
    coverImage: "/gallery/Recruitment_01.webp",
    images: range("Recruitment", 1, 20),
  },
  {
    id: "mock-interview",
    name: "Mock Interview",
    coverImage: "/gallery/MockInterview_04.webp",
    images: range("MockInterview", 1, 11),
  },
  {
    id: "interviews",
    name: "Interviews",
    coverImage: "/gallery/Interviews_05.webp",
    images: range("Interviews", 1, 8),
  },
  {
    id: "plantation",
    name: "Plantation",
    coverImage: "/gallery/Plantation_01.webp",
    images: range("Plantation", 1, 13),
  },
  {
    id: "activities",
    name: "Activities",
    coverImage: "/gallery/Activities_03.webp",
    images: range("Activities", 1, 7),
  },
];

export const TOTAL_GALLERY_PHOTOS = EVENT_GALLERIES.reduce(
  (sum, event) => sum + event.images.length,
  0
);
