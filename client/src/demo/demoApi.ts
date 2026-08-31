// ---------------------------------------------------------------------------
// Demo API for the GitHub Pages demo build (VITE_DEMO_MODE=true).
//
// The real app talks to an Express + PostgreSQL backend via /api/*.
// GitHub Pages can only serve static files, so this module patches
// window.fetch and answers all /api/* requests from the in-memory
// sample data in demoData.ts. Everything else passes through untouched.
// ---------------------------------------------------------------------------

import {
  categories,
  conditions,
  items,
  users,
  rentals,
  nextId,
  type DemoItem,
} from "./demoData";

const realFetch = window.fetch.bind(window);

function joinedItem(item: DemoItem) {
  const category = categories.find((c) => c.categoryid === item.categoryid);
  const condition = conditions.find((c) => c.conditionid === item.conditionid);
  return {
    ...item,
    categoryname: category ? category.categoryname : "Ukjent",
    conditionname: condition ? condition.conditionname : "Ukjent",
  };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function readBody(init?: RequestInit): Record<string, unknown> {
  if (!init || !init.body || typeof init.body !== "string") return {};
  try {
    return JSON.parse(init.body);
  } catch {
    return {};
  }
}

async function handleApi(
  url: URL,
  init?: RequestInit
): Promise<Response> {
  const method = (init && init.method ? init.method : "GET").toUpperCase();
  // path segments after /api/, e.g. ["items", "3", "rentals"]
  const segments = url.pathname
    .slice(url.pathname.indexOf("/api/") + 5)
    .split("/")
    .filter(Boolean);
  const [head, second, third] = segments;

  // Small delay so loading states behave like a real backend
  await new Promise((resolve) => setTimeout(resolve, 120));

  if (head === "categories") return json(categories);
  if (head === "conditions") return json(conditions);

  if (head === "users" && second) {
    const user = users.find((u) => u.userid === Number(second));
    if (!user) return json({ error: "User not found" }, 404);
    return json({ userid: user.userid, username: user.username, email: user.email });
  }

  if (head === "register" && method === "POST") {
    const body = readBody(init);
    const username = String(body.username || "demobruker");
    // The demo visitor is always user 99; remember the chosen name so
    // profile and owner lookups stay consistent.
    const demoUser = users.find((u) => u.userid === 99)!;
    demoUser.username = username;
    const user = { userID: 99, username };
    return json({ ...demoUser, userID: 99, token: "demo-token", user }, 201);
  }

  if (head === "login" && method === "POST") {
    const body = readBody(init);
    const username = String(body.username || "demobruker");
    const demoUser = users.find((u) => u.userid === 99)!;
    demoUser.username = username;
    return json({ token: "demo-token", user: { userID: 99, username } });
  }

  if (head === "rentals") {
    // GET /api/rentals?userID=...
    if (!second && method === "GET") {
      const userID = Number(url.searchParams.get("userID"));
      const result = rentals
        .filter((r) => r.renterid === userID)
        .map((r) => {
          const item = items.find((i) => i.itemid === r.itemid);
          return item
            ? {
                ...joinedItem(item),
                startdate: r.startdate,
                enddate: r.enddate,
                rentalid: r.rentalid,
              }
            : null;
        })
        .filter(Boolean);
      return json(result);
    }
    // GET /api/rentals/:itemid/:userid
    if (second && third && method === "GET") {
      const rental = rentals.find(
        (r) => r.itemid === Number(second) && r.renterid === Number(third)
      );
      return json({ rental: rental || null });
    }
    // DELETE /api/rentals/:rentalID
    if (second && method === "DELETE") {
      const index = rentals.findIndex((r) => r.rentalid === Number(second));
      if (index === -1) return json({ error: "Rental not found" }, 404);
      const [removed] = rentals.splice(index, 1);
      return json({ message: "Rental canceled", rental: removed });
    }
  }

  if (head === "items") {
    // GET /api/items
    if (!second && method === "GET") {
      return json(items.map(joinedItem));
    }
    // POST /api/items (new listing, multipart form)
    if (!second && method === "POST") {
      const form = init && init.body instanceof FormData ? init.body : null;
      const get = (key: string, fallback = "") =>
        form && form.get(key) != null ? String(form.get(key)) : fallback;
      const image = form ? form.get("image") : null;
      const imageurl =
        image instanceof File && image.size > 0
          ? URL.createObjectURL(image)
          : `${import.meta.env.BASE_URL || "/"}demo/nytt-objekt.svg`;
      const item: DemoItem = {
        itemid: nextId.item++,
        itemname: get("itemName", "Nytt objekt"),
        itemdesc: get("itemDesc"),
        price: Number(get("price", "0")),
        categoryid: Number(get("categoryID", "1")),
        conditionid: Number(get("conditionID", "2")),
        locationid: nextId.item,
        publishedby: 99,
        imageurl,
        available_from: get("available_from", "2026-01-01") + "T00:00:00.000Z",
        available_to: get("available_to", "2026-12-31") + "T00:00:00.000Z",
        latitude: Number(get("latitude", "63.4305")),
        longitude: Number(get("longitude", "10.3951")),
        address: get("address", "Trondheim"),
      };
      items.push(item);
      return json({ message: "Objekt publisert!", item: joinedItem(item) }, 201);
    }
    // GET /api/items/search?category=&startDate=&endDate=
    if (second === "search" && method === "GET") {
      const category = url.searchParams.get("category");
      let result = items.map(joinedItem);
      if (category) {
        result = result.filter((i) => i.categoryid === Number(category));
      }
      return json(result);
    }
    // GET /api/items/published/:userID
    if (second === "published" && third) {
      return json(
        items.filter((i) => i.publishedby === Number(third)).map(joinedItem)
      );
    }
    // GET /api/items/rented/:userID
    if (second === "rented" && third) {
      const rented = rentals
        .filter((r) => r.renterid === Number(third))
        .map((r) => items.find((i) => i.itemid === r.itemid))
        .filter((i): i is DemoItem => Boolean(i))
        .map(joinedItem);
      return json(rented);
    }
    // POST /api/items/:id/rentals
    if (second && third === "rentals" && method === "POST") {
      const item = items.find((i) => i.itemid === Number(second));
      if (!item) return json({ error: "Item not found" }, 404);
      const body = readBody(init);
      const startDate = String(body.startDate || "");
      const endDate = String(body.endDate || "");
      const overlap = rentals.some(
        (r) =>
          r.itemid === item.itemid &&
          startDate <= r.enddate.slice(0, 10) &&
          endDate >= r.startdate.slice(0, 10)
      );
      if (overlap) {
        return json(
          { error: "Det er dessverre ikke mulig å leie objektet i denne perioden." },
          400
        );
      }
      const rental = {
        rentalid: nextId.rental++,
        itemid: item.itemid,
        renterid: Number(body.renterid) || 99,
        startdate: startDate + "T00:00:00.000Z",
        enddate: endDate + "T00:00:00.000Z",
      };
      rentals.push(rental);
      return json({ message: "Periode leid ut!", rental });
    }
    // GET/PUT/DELETE /api/items/:id
    if (second) {
      const item = items.find((i) => i.itemid === Number(second));
      if (!item) return json({ error: "Item not found" }, 404);
      if (method === "GET") return json(joinedItem(item));
      if (method === "PUT") {
        const body = readBody(init);
        if (body.itemname != null) item.itemname = String(body.itemname);
        if (body.itemdesc != null) item.itemdesc = String(body.itemdesc);
        if (body.price != null) item.price = Number(body.price);
        if (body.categoryid != null) item.categoryid = Number(body.categoryid);
        if (body.conditionid != null) item.conditionid = Number(body.conditionid);
        if (body.available_from) item.available_from = String(body.available_from);
        if (body.available_to) item.available_to = String(body.available_to);
        if (body.latitude != null) item.latitude = Number(body.latitude);
        if (body.longitude != null) item.longitude = Number(body.longitude);
        return json({ message: "Objekt oppdatert", item: joinedItem(item) });
      }
      if (method === "DELETE") {
        const index = items.findIndex((i) => i.itemid === item.itemid);
        items.splice(index, 1);
        return json({ message: "Objekt slettet" });
      }
    }
  }

  return json({ error: "Not found (demo)" }, 404);
}

window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const urlString =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;
  if (urlString.includes("/api/")) {
    const url = new URL(
      urlString.slice(urlString.indexOf("/api/")),
      window.location.origin
    );
    return handleApi(url, init);
  }
  return realFetch(input, init);
};

// A small banner so visitors know they are looking at sample data.
function addDemoBanner() {
  const banner = document.createElement("div");
  banner.textContent =
    "Demoversjon med eksempeldata – endringer lagres bare i nettleseren din";
  banner.setAttribute(
    "style",
    [
      "position:fixed",
      "bottom:0",
      "left:0",
      "right:0",
      "z-index:2000",
      "background:#514066",
      "color:#fff",
      "text-align:center",
      "font-size:13px",
      "padding:6px 12px",
      "font-family:sans-serif",
      "opacity:0.92",
    ].join(";")
  );
  document.body.appendChild(banner);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", addDemoBanner);
} else {
  addDemoBanner();
}

export {};
