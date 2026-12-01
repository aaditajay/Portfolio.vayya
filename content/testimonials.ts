import { PLACEHOLDER } from "./site";

/**
 * Testimonials — populated with dummy placeholder entries until real quotes
 * are added. Replace each entry with verified quotes and portraits when ready.
 */
export type Testimonial = {
  quote: string;
  name: string;
  designation: string;
  organisation: string;
  context: string; // how you worked together
  photo?: string;
};

export const testimonials: Testimonial[] = [];

/** Preserved hidden drafts until verified quotes & portraits are added. */
export const hiddenTestimonialDrafts: Testimonial[] = [
  {
    quote:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam.",
    name: "Sachin Raj M",
    designation: "Program Manager",
    organisation: "µLearn Foundation",
    context: "µLearn Foundation",
    photo: PLACEHOLDER,
  },
  {
    quote:
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident.",
    name: "Deepu S Nath",
    designation: "MD",
    organisation: "Faya",
    context: "Faya",
    photo: PLACEHOLDER,
  },
  {
    quote:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat, quis autem vel eum iure reprehenderit.",
    name: "Deepa Nair",
    designation: "Founder",
    organisation: "HR Evolve",
    context: "HR Evolve",
    photo: PLACEHOLDER,
  },
];

/** Fallback slot labels kept for reference. */
export const testimonialSlots = [
  "Someone from µLearn Foundation",
  "Someone from an event or partnership",
  "Someone from a technical team",
];
