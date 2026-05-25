import type { Service } from "./types";

export const services: Service[] = [
  {
    id: "service-1",
    name: "Quick Rinse",
    description: "A fast and efficient exterior wash to remove daily grime.",
    price: 2.99,
    duration: 20,
  },
  {
    id: "service-2",
    name: "Standard Wash",
    description: "A thorough exterior wash with soap and a gentle dry.",
    price: 4.99,
    duration: 35,
  },
  {
    id: "service-3",
    name: "Premium Detail",
    description: "Complete exterior wash, dry, and polish for a showroom shine.",
    price: 9.99,
    duration: 60,
  },
];

export const locations: string[] = [
  "Lakeshore Greens - Tower A Parking",
  "Lakeshore Greens - Tower B Parking",
  "Lakeshore Greens - Tower C Parking",
  "Lakeshore Greens - Clubhouse Visitor Parking",
  "Lakeshore Greens - Sports Arena Parking",
];
