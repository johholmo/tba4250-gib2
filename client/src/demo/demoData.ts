// ---------------------------------------------------------------------------
// Demo data for the GitHub Pages demo build (VITE_DEMO_MODE=true).
// Replaces the PostgreSQL database with in-memory sample data so the app
// can be browsed live without a backend.
// ---------------------------------------------------------------------------

const BASE = import.meta.env.BASE_URL || "/";

export interface DemoCategory {
  categoryid: number;
  categoryname: string;
}

export interface DemoCondition {
  conditionid: number;
  conditionname: string;
}

export interface DemoUser {
  userid: number;
  username: string;
  email: string;
}

export interface DemoItem {
  itemid: number;
  itemname: string;
  itemdesc: string;
  price: number;
  categoryid: number;
  conditionid: number;
  locationid: number;
  publishedby: number;
  imageurl: string | null;
  available_from: string;
  available_to: string;
  latitude: number;
  longitude: number;
  address: string;
}

export interface DemoRental {
  rentalid: number;
  itemid: number;
  renterid: number;
  startdate: string;
  enddate: string;
}

export const categories: DemoCategory[] = [
  { categoryid: 1, categoryname: "Verktøy" },
  { categoryid: 2, categoryname: "Friluftsliv" },
  { categoryid: 3, categoryname: "Sport" },
  { categoryid: 4, categoryname: "Elektronikk" },
  { categoryid: 5, categoryname: "Arrangement" },
];

export const conditions: DemoCondition[] = [
  { conditionid: 1, conditionname: "Som ny" },
  { conditionid: 2, conditionname: "God" },
  { conditionid: 3, conditionname: "Mye brukt" },
];

// userid 99 is the demo visitor; the username is overwritten with whatever
// name the visitor logs in with.
export const users: DemoUser[] = [
  { userid: 1, username: "olanordmann", email: "ola@example.com" },
  { userid: 2, username: "karinordmann", email: "kari@example.com" },
  { userid: 99, username: "demobruker", email: "demo@example.com" },
];

export const items: DemoItem[] = [
  {
    itemid: 1,
    itemname: "Bosch slagdrill",
    itemdesc:
      "Kraftig slagdrill med to batterier og lader. Perfekt til oppussingsprosjekter. Bits og borsett følger med.",
    price: 120,
    categoryid: 1,
    conditionid: 1,
    locationid: 1,
    publishedby: 1,
    imageurl: `${BASE}demo/drill.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.4292,
    longitude: 10.4028,
    address: "Bakklandet, Trondheim",
  },
  {
    itemid: 2,
    itemname: "Telt til 4 personer",
    itemdesc:
      "Romslig kuppeltelt med god plass til fire. Vanntett og enkelt å sette opp. Brukt på et par turer i Sylan.",
    price: 200,
    categoryid: 2,
    conditionid: 2,
    locationid: 2,
    publishedby: 2,
    imageurl: `${BASE}demo/telt.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.413,
    longitude: 10.434,
    address: "Moholt, Trondheim",
  },
  {
    itemid: 3,
    itemname: "Kano med padleårer",
    itemdesc:
      "Stabil kano for to-tre personer. Årer og vester følger med. Kan hentes ved Nidelva – perfekt for en dagstur.",
    price: 350,
    categoryid: 2,
    conditionid: 2,
    locationid: 3,
    publishedby: 1,
    imageurl: `${BASE}demo/kano.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.4235,
    longitude: 10.39,
    address: "Øya, Trondheim",
  },
  {
    itemid: 4,
    itemname: "Terrengsykkel",
    itemdesc:
      "Fulldempet terrengsykkel i størrelse M. Nylig servicet med nye bremseklosser. Hjelm kan lånes med.",
    price: 250,
    categoryid: 3,
    conditionid: 2,
    locationid: 4,
    publishedby: 2,
    imageurl: `${BASE}demo/sykkel.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.418,
    longitude: 10.402,
    address: "Gløshaugen, Trondheim",
  },
  {
    itemid: 5,
    itemname: "Partytelt 6x3 m",
    itemdesc:
      "Stort partytelt med avtagbare vegger. Passer til hagefest, konfirmasjon eller studentarrangement. Leveres i to bager.",
    price: 400,
    categoryid: 5,
    conditionid: 1,
    locationid: 5,
    publishedby: 1,
    imageurl: `${BASE}demo/partytelt.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.444,
    longitude: 10.444,
    address: "Lade, Trondheim",
  },
  {
    itemid: 6,
    itemname: "Projektor (Full HD)",
    itemdesc:
      "Lyssterk Full HD-projektor med HDMI og høyttaler. Fin til filmkveld eller presentasjoner. Lerret kan leies i tillegg.",
    price: 180,
    categoryid: 4,
    conditionid: 1,
    locationid: 6,
    publishedby: 99,
    imageurl: `${BASE}demo/projektor.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.431,
    longitude: 10.395,
    address: "Midtbyen, Trondheim",
  },
  {
    itemid: 7,
    itemname: "Langrennsski 190 cm",
    itemdesc:
      "Klassiske langrennsski med staver og sko i størrelse 43. Nysmurte og klare for Bymarka.",
    price: 100,
    categoryid: 3,
    conditionid: 3,
    locationid: 7,
    publishedby: 1,
    imageurl: `${BASE}demo/ski.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.409,
    longitude: 10.345,
    address: "Byåsen, Trondheim",
  },
  {
    itemid: 8,
    itemname: "Høytrykkspyler",
    itemdesc:
      "Kärcher høytrykkspyler med terrassevasker. Perfekt til vårvask av terrasse, bil eller sykkel.",
    price: 150,
    categoryid: 1,
    conditionid: 2,
    locationid: 8,
    publishedby: 2,
    imageurl: `${BASE}demo/spyler.svg`,
    available_from: "2026-01-01T00:00:00.000Z",
    available_to: "2026-12-31T00:00:00.000Z",
    latitude: 63.427,
    longitude: 10.51,
    address: "Ranheim, Trondheim",
  },
];

export const rentals: DemoRental[] = [
  {
    rentalid: 1,
    itemid: 7,
    renterid: 99,
    startdate: "2026-12-20T00:00:00.000Z",
    enddate: "2026-12-27T00:00:00.000Z",
  },
];

export const nextId = {
  item: 9,
  rental: 2,
  user: 100,
};
