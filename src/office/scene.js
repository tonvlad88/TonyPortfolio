// The animated office on the company page: rooms, daily routines and drawing.
// Everything in it is made up. It has no connection to the company's real work.
import { PEOPLE, sprite, W, H } from "./people";
import * as talk from "./talk";

const T = 16, COLS = 30, ROWS = 19;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);

const files = import.meta.glob("./art/*.png", { eager: true, import: "default" });
let loading;
/** Artwork from Pixel Agents, see art/LICENSE.txt. */
export function loadArt() {
  loading ??= Promise.all(Object.entries(files).map(async ([path, url]) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return [path.slice(6, -4), image];
  })).then(Object.fromEntries);
  return loading;
}

export function openOffice(view, art) {
  const ctx = view.getContext("2d");

  // ---------- Rooms ----------
  const blocked = new Set();
  const at = (x, y) => y * COLS + x;
  const block = (x, y, w = 1, h = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) blocked.add(at(x + i, y + j));
  };
  block(0, 0, COLS, 2); block(0, 0, 1, ROWS); block(COLS - 1, 0, 1, ROWS); block(0, ROWS - 1, COLS, 1);
  block(17, 0, 1, 5); block(17, 7, 1, 6); block(17, 15, 1, 4); // gaps lead to the sala and the pantry
  block(18, 9, 11, 2); // wall between the sala and the pantry

  const things = []; // { z, draw }, drawn from back to front
  function stamp(name, x, y, flip) {
    const image = art[name];
    if (!flip) { ctx.drawImage(image, x, y); return; }
    ctx.save(); ctx.translate(x + image.width, y); ctx.scale(-1, 1); ctx.drawImage(image, 0, 0); ctx.restore();
  }
  const thing = (name, x, y, z, flip) => things.push({ z, draw: () => stamp(name, x * T, y * T, flip) });

  const DESKS = {
    operations: [2, 3], developer: [7, 3], reviewer: [12, 3],
    marketer: [2, 8], support: [7, 8], librarian: [12, 8], manager: [7, 13],
  };
  for (const [id, [x, y]] of Object.entries(DESKS)) {
    block(x, y, 3, 2);
    thing("DESK_FRONT", x, y, (y + 2) * T - 2);
    things.push({ z: (y + 2) * T - 1, draw: () => {
      const on = staff.find((p) => p.id === id).typing;
      stamp(on ? `PC_FRONT_ON_${1 + (Math.floor(clock * 4) % 3)}` : "PC_FRONT_OFF", (x + 1) * T, y * T);
    } });
    thing("CUSHIONED_CHAIR_BACK", x + 1, y + 2, (y + 3) * T + 1);
  }
  // Sala
  thing("SOFA_FRONT", 22, 4, 5 * T - 8); thing("SOFA_BACK", 22, 7, 8 * T + 2);
  thing("SOFA_SIDE", 21, 5, 6 * T - 8); thing("SOFA_SIDE", 24, 5, 6 * T - 8, true);
  thing("COFFEE_TABLE", 22, 5, 7 * T - 1);
  block(22, 4, 2, 1); block(22, 7, 2, 1); block(21, 5, 1, 2); block(24, 5, 1, 2); block(22, 5, 2, 2);
  const SOFA = [
    [22, 4, "down"], [23, 4, "down"], [21, 5, "right"], [24, 5, "left"],
    [21, 6, "right"], [24, 6, "left"], [22, 7, "up"], [23, 7, "up"],
  ];
  thing("LARGE_PLANT", 27, 1, 4 * T); block(27, 2, 2, 2);
  thing("PLANT", 28, 7, 9 * T - 1); block(28, 8);
  // Pantry (the counter and fridge are painted with the background)
  block(18, 11, 5, 1);
  thing("TABLE_FRONT", 23, 12, 16 * T - 2); block(23, 13, 3, 3);
  const SEATS = [];
  for (const y of [13, 14, 15]) {
    thing("WOODEN_CHAIR_SIDE", 22, y - 1, (y + 1) * T - 8); block(22, y); SEATS.push([22, y, "right"]);
    thing("WOODEN_CHAIR_SIDE", 26, y - 1, (y + 1) * T - 8, true); block(26, y); SEATS.push([26, y, "left"]);
  }
  thing("CACTUS", 28, 16, 18 * T - 1); block(28, 17);
  // Around the desks
  thing("PLANT_2", 1, 16, 18 * T - 1); block(1, 17);
  thing("PLANT", 16, 16, 18 * T - 1); block(16, 17);
  thing("BIN", 11, 14, 15 * T - 1); block(11, 14);

  // Places to spend a break: [column, row, facing]
  const SPOTS = {
    sofa: SOFA,
    table: SEATS,
    coffee: [[18, 12, "up"], [20, 12, "up"]],
    stand: [[19, 14, "down"], [20, 16, "right"], [18, 17, "up"], [27, 12, "left"], [24, 17, "up"]],
    window: [[5, 2, "up"], [10, 2, "up"], [14, 2, "up"]],
    books: [[19, 2, "up"], [20, 2, "up"]],
    plants: [[2, 17, "left"], [15, 17, "right"], [27, 8, "right"], [27, 17, "right"], [26, 3, "right"]],
    corridor: [[16, 12, "left"], [15, 12, "right"]],
    stretch: [[4, 15, "down"], [13, 14, "down"], [13, 16, "down"], [20, 8, "down"]],
  };
  const taken = new Map();
  function claim(p, kind) {
    const open = SPOTS[kind].filter((s) => !taken.has(s));
    const spot = kind === "sofa" ? open[0] : pick(open);
    if (spot) { taken.set(spot, p); p.spots.push(spot); }
    return spot;
  }
  const release = (p) => { for (const s of p.spots) taken.delete(s); p.spots = []; };

  /** Shortest way around the furniture; only the last step may be a seat. */
  function route(fromX, fromY, toX, toY) {
    const start = at(fromX, fromY), goal = at(toX, toY);
    const came = new Map([[start, -1]]), queue = [start];
    for (let i = 0; i < queue.length && !came.has(goal); i++) {
      const here = queue[i], x = here % COLS, y = Math.floor(here / COLS);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = at(x + dx, y + dy);
        if (came.has(next) || (blocked.has(next) && next !== goal)) continue;
        came.set(next, here); queue.push(next);
      }
    }
    if (!came.has(goal)) return null;
    const path = [];
    for (let n = goal; n !== -1; n = came.get(n)) path.unshift([n % COLS, Math.floor(n / COLS)]);
    return path; // begins with the starting tile
  }

  // ---------- People ----------
  let clock = 0, frameTime = 0;
  const deskOf = (p) => [DESKS[p.id][0] + 1, DESKS[p.id][1] + 2, "up"];
  const staff = PEOPLE.map((who) => {
    const [x, y] = deskOf(who);
    return {
      ...who, x, y, dir: "up", pose: "sit", doing: "Naa sa lamesa", job: false, shift: 0, mode: "break", typing: false,
      item: null, bubble: null, until: 0, eyes: "open", blink: rand(1, 5), spots: [], pace: rand(2.3, 2.9),
      script: null, ate: {}, last: "", group: null,
    };
  });
  const say = (p, text, seconds = 2.6) => { p.bubble = text; p.until = clock + seconds; };

  // Each script is a generator: "yield" means "wait for the next frame".
  function* wait(seconds) { const end = clock + seconds; while (clock < end) yield; }
  function* walk(p, [x, y, dir], hurry = 1) {
    const path = route(Math.round(p.x), Math.round(p.y), x, y) ?? [];
    for (const [tx, ty] of path) {
      while (p.x !== tx || p.y !== ty) {
        p.pose = "walk";
        p.dir = tx > p.x ? "right" : tx < p.x ? "left" : ty > p.y ? "down" : "up";
        const step = p.pace * hurry * frameTime;
        p.x += Math.sign(tx - p.x) * Math.min(step, Math.abs(tx - p.x));
        p.y += Math.sign(ty - p.y) * Math.min(step, Math.abs(ty - p.y));
        yield;
      }
    }
    p.pose = "stand"; p.dir = dir;
  }

  function* work(p) {
    p.doing = "Padulong sa lamesa";
    say(p, pick(p.missed ? talk.LEAVE : talk.START), 2);
    p.missed = false;
    yield* walk(p, deskOf(p), 1.7);
    p.pose = "type"; p.typing = true; p.doing = "Nagtrabaho";
    while (p.job) yield;
    p.typing = false; p.pose = "sit"; p.doing = "Bag-o lang nahuman";
    say(p, pick(talk.DONE));
    yield* wait(3);
  }

  // What people gladly leave for a good chismis (never a meal or a nap)
  const DROPS = ["", "desk", "read", "window", "plants", "stretch", "phone"];
  const ACTIVITIES = {
    *desk(p) {
      p.doing = "Naa sa lamesa";
      yield* walk(p, deskOf(p));
      p.pose = "sit";
      yield* wait(rand(10, 26));
    },
    *coffee(p) {
      const machine = claim(p, "coffee");
      if (!machine) { yield* wait(1); return; }
      p.doing = "Nagtimpla ug kape";
      yield* walk(p, machine);
      say(p, pick(talk.COFFEE));
      yield* wait(rand(4, 6));
      release(p);
      p.item = "mug"; p.doing = "Nagkape";
      const spot = claim(p, Math.random() < 0.6 ? "sofa" : "stand") ?? claim(p, "stand");
      yield* walk(p, spot ?? deskOf(p));
      if (!spot || SOFA.includes(spot)) p.pose = "sit";
      yield* wait(rand(12, 24));
    },
    *lunch(p) { yield* meal(p, "Nagpaniudto", "bowl", talk.LUNCH, rand(28, 45)); },
    *merienda(p) { yield* meal(p, "Nagpainit", "snack", talk.MERIENDA, rand(16, 26)); },
    *read(p) {
      const shelf = claim(p, "books");
      if (!shelf) { yield* wait(1); return; }
      p.doing = "Nangitag libro";
      yield* walk(p, shelf);
      yield* wait(3);
      release(p);
      p.item = "book"; p.doing = "Nagbasa ug libro";
      yield* walk(p, claim(p, "sofa") ?? deskOf(p));
      p.pose = "sit";
      yield* wait(rand(16, 30));
    },
    *nap(p) {
      const seat = claim(p, "sofa");
      if (!seat) { yield* wait(1); return; }
      p.doing = "Natulog kadiyot";
      yield* walk(p, seat);
      p.pose = "sit"; p.eyes = "closed";
      const end = clock + rand(16, 28);
      while (clock < end) { say(p, "z z z", 1.6); yield* wait(3); }
      p.eyes = "open";
      say(p, talk.NAP);
      yield* wait(2);
    },
    *window(p) {
      const spot = claim(p, "window");
      if (!spot) { yield* wait(1); return; }
      p.doing = "Nagtan-aw sa gawas";
      yield* walk(p, spot);
      yield* wait(3);
      const h = new Date().getHours();
      say(p, h < 5 || h >= 19 ? talk.SKY.night : h < 10 ? talk.SKY.morning : h >= 17 ? talk.SKY.sunset : talk.SKY.day);
      yield* wait(rand(6, 11));
    },
    *plants(p) {
      p.doing = "Nagbisbis sa mga tanom"; p.item = "can";
      for (let i = 0; i < 2; i++) {
        const spot = claim(p, "plants");
        if (!spot) break;
        yield* walk(p, spot);
        yield* wait(4.5);
        release(p);
      }
      say(p, talk.PLANTS);
      yield* wait(1.5);
    },
    *stretch(p) {
      const spot = claim(p, "stretch");
      if (!spot) { yield* wait(1); return; }
      p.doing = "Nag-inat-inat";
      yield* walk(p, spot);
      say(p, talk.STRETCH);
      p.pose = "stretch";
      yield* wait(rand(7, 11));
    },
    *pet(p) {
      const pet = pick(pets.filter((q) => q.pose === "sit" && !q.held));
      if (!pet) { yield* wait(1); return; }
      pet.held = p;
      p.doing = pet.kind === "DOG" ? "Nagdula sa iro" : "Nagdula sa iring";
      const { x, y } = pet;
      const side = [[x - 1, y, "right"], [x + 1, y, "left"]].find(([a, b]) => !blocked.has(at(a, b)));
      if (side) {
        yield* walk(p, side);
        say(p, pick(pet.kind === "DOG" ? talk.PET : talk.CAT));
        pet.happy = clock + 6;
        yield* wait(6);
      }
      pet.held = null;
    },
    *phone(p) {
      p.doing = "Nakig-istorya sa telepono"; p.item = "phone";
      say(p, talk.HELLO);
      for (let i = 0; i < 3; i++) {
        yield* walk(p, pick([...SPOTS.corridor, ...SPOTS.stretch]), 0.6);
        yield* wait(rand(2, 4));
        say(p, pick(talk.PHONE));
      }
      yield* wait(2.6);
    },
    *chat(p) {
      let group = groups[0]; // one sala, so one conversation at a time
      if (group && (group.members.length >= group.size || (group.state === "talking" && group.lines.length < 4))) { yield* wait(1); return; }
      if (!group) {
        group = newGroup(4 + Math.floor(Math.random() * 4));
        say(p, pick(talk.GATHER));
        const others = staff.filter((q) => q !== p && !q.job && q.mode !== "work" && DROPS.includes(q.last));
        for (const q of shuffle(others).slice(0, group.size - 1)) start(q, () => join(q, group));
      }
      yield* join(p, group);
    },
  };

  function* meal(p, doing, item, lines, seconds) {
    const seat = claim(p, "table");
    if (!seat) { yield* wait(1); return; }
    p.doing = "Nangandam sa pagkaon";
    yield* walk(p, [pick([19, 20, 21]), 12, "up"]);
    yield* wait(2);
    p.doing = doing;
    yield* walk(p, seat);
    p.pose = "sit"; p.item = item;
    const end = clock + seconds;
    while (clock < end) {
      yield* wait(rand(3, 9));
      if (Math.random() < 0.6 && !staff.some((q) => q.bubble && q.item === item)) say(p, pick(lines));
    }
  }

  // ---------- Conversations in the sala ----------
  let groups = [];
  /** A new topic every gathering; none repeats until all have been used. */
  function nextTopic() {
    let used = [];
    try { used = JSON.parse(localStorage.getItem("chismis") ?? "[]"); } catch { /* start over */ }
    let fresh = talk.CHISMIS.filter((c) => !used.includes(c.topic));
    if (!fresh.length) { // keep the last one out, so it never comes up twice in a row
      used = used.slice(-1);
      fresh = talk.CHISMIS.filter((c) => !used.includes(c.topic));
    }
    const next = pick(fresh);
    try { localStorage.setItem("chismis", JSON.stringify([...used, next.topic])); } catch { /* fine without it */ }
    return next;
  }
  function newGroup(size) {
    const group = { members: [], seated: new Set(), state: "open", size, since: clock, topic: null, lines: [] };
    groups.push(group);
    return group;
  }
  function* join(p, group) {
    const seat = claim(p, "sofa");
    if (!seat) { yield* wait(1); return; }
    group.members.push(p); p.group = group; p.doing = "Padulong sa sala";
    yield* walk(p, seat);
    p.pose = "sit"; p.doing = "Naghulat sa chismis";
    if (group.state === "talking") say(p, pick(talk.LATE), 2);
    group.seated.add(p);
    while (group.state !== "over") {
      if (group.topic) p.doing = `Nag-chismis: ${group.topic}`;
      yield;
    }
    yield* wait(rand(1, 4));
  }
  function runGroup(group) {
    const here = group.members.filter((p) => group.seated.has(p));
    if (group.state === "open") {
      const ready = here.length >= 2 && (here.length === group.members.length || clock - group.since > 20);
      if (ready) {
        const { topic, lines } = nextTopic();
        Object.assign(group, { state: "talking", topic, lines: [...lines], turn: Math.floor(Math.random() * here.length), next: clock + 1, gasp: Infinity });
      } else if (clock - group.since > 35) group.state = "over";
      return;
    }
    if (here.length < 2) { group.state = "over"; return; }
    if (clock > group.gasp) { // someone else can't keep quiet
      group.gasp = Infinity;
      const quiet = here.filter((p) => !p.bubble);
      if (quiet.length) say(pick(quiet), pick(talk.REACT).replace("{name}", group.speaker.name), 1.5);
    }
    if (clock < group.next) return;
    if (!group.lines.length) {
      say(pick(here), pick(talk.ENDING));
      group.state = "over";
      return;
    }
    const line = group.lines.shift(), seconds = 2.2 + line.length * 0.06;
    group.speaker = here[group.turn++ % here.length];
    say(group.speaker, line, seconds);
    if (here.length > 2 && Math.random() < 0.55) group.gasp = clock + seconds * 0.5;
    group.next = clock + seconds + 0.4;
  }

  // ---------- Who does what next ----------
  function start(p, make) {
    release(p);
    for (const pet of pets) if (pet.held === p) pet.held = null;
    if (p.group) {
      p.group.members = p.group.members.filter((q) => q !== p);
      if (p.group.seated.delete(p) && p.group.state === "talking") p.missed = true;
      p.group = null;
    }
    Object.assign(p, { item: null, bubble: null, eyes: "open", typing: false, pose: "stand" });
    p.script = make();
  }
  function choose(p) {
    const now = new Date(), h = now.getHours(), today = now.toDateString();
    const tableFree = SEATS.some((s) => !taken.has(s));
    if (h === 12 && p.ate.lunch !== today && tableFree) { p.ate.lunch = today; return "lunch"; }
    if (h === 15 && p.ate.merienda !== today && tableFree && Math.random() < 0.5) { p.ate.merienda = today; return "merienda"; }
    const odds = {
      desk: p.last === "desk" ? 2 : 6, chat: 14, coffee: h < 11 ? 5 : 3, read: 2, nap: h === 13 || h === 14 ? 3 : 1,
      window: 2, plants: 1.2, stretch: 1.5, pet: 1.5, phone: 1,
    };
    if (p.last && p.last !== "desk" && p.last in odds) odds[p.last] = 0;
    let roll = Math.random() * Object.values(odds).reduce((a, b) => a + b, 0);
    for (const [name, weight] of Object.entries(odds)) if ((roll -= weight) < 0) return name;
    return "desk";
  }
  function update(p) {
    if (p.job && p.mode !== "work") { p.mode = "work"; start(p, () => work(p)); }
    if (p.script.next().done) {
      p.mode = "break";
      if (!p.job) {
        p.last = choose(p);
        start(p, () => ACTIVITIES[p.last](p));
      }
    }
    if (p.bubble && clock > p.until) p.bubble = null;
    p.blink -= frameTime;
    if (p.blink < -0.14) p.blink = rand(2, 6);
  }

  // ---------- Pets ----------
  const pets = [["DOG", 14, 13], ["CAT", 26, 8]].map(([kind, x, y]) => ({
    kind, x, y, dir: "down", pose: "sit", pace: kind === "DOG" ? 2.2 : 1.8, held: null, happy: 0,
  }));
  function* petLife(pet) {
    for (;;) {
      pet.pose = "sit"; pet.dir = pick(["down", "down", "up"]);
      const end = clock + rand(6, 18);
      while (clock < end || pet.held) yield;
      let goal;
      do goal = [1 + Math.floor(Math.random() * 28), 2 + Math.floor(Math.random() * 16)];
      while (blocked.has(at(...goal)) || !route(pet.x, pet.y, ...goal));
      yield* walk(pet, [...goal, "down"]);
    }
  }
  for (const pet of pets) pet.script = petLife(pet);

  // ---------- Background ----------
  const back = document.createElement("canvas");
  back.width = COLS * T; back.height = ROWS * T;
  let paintedHour = -1;
  function paintRooms(hour) {
    paintedHour = hour;
    const g = back.getContext("2d");
    const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    box("#141722", 0, 0, back.width, back.height);
    // Floorboards, the sala's floor and rug, and the pantry's tiles
    for (let y = 2; y < 18; y++) for (let x = 1; x < 18; x++) {
      box(y % 2 ? "#80532f" : "#855732", x * T, y * T, T, T);
      box("#734927", x * T, y * T + 7, T, 1); box("#734927", x * T, y * T + 15, T, 1);
      box("#734927", x * T + ((x * 5 + y * 3) % 12), y * T, 1, 7);
      box("#734927", x * T + ((x * 7 + y * 5) % 13), y * T + 8, 1, 7);
    }
    box("#41698f", 18 * T, 2 * T, 11 * T, 7 * T);
    for (let y = 2; y < 9; y++) for (let x = 18; x < 29; x++) if ((x + y) % 2) box("#44709a", x * T, y * T, T, T);
    box("#b8873f", 20 * T + 2, 3 * T + 6, 6 * T - 4, 5 * T + 4); box("#6b3550", 20 * T + 4, 3 * T + 8, 6 * T - 8, 5 * T);
    for (let y = 11; y < 18; y++) for (let x = 18; x < 29; x++) g.drawImage(art.FLOOR_CHECK, x * T, y * T);
    box("rgba(196,180,158,.72)", 18 * T, 11 * T, 11 * T, 7 * T); // softens the tiles
    // Walls
    const wall = (x, y, w) => {
      box("#36445f", x * T, y * T, w * T, 32); box("#1b2234", x * T, y * T, w * T, 5);
      box("#56688a", x * T, y * T + 27, w * T, 2); box("#232c42", x * T, y * T + 29, w * T, 3);
    };
    wall(1, 0, 28); wall(18, 9, 11);
    for (const [y, h] of [[1, 4], [7, 6], [15, 3]]) {
      box("#1b2234", 17 * T + 3, y * T, 10, h * T); box("#2b3650", 17 * T + 5, y * T, 6, h * T - 2);
    }
    // Windows follow the time of day
    const night = hour < 5 || hour >= 19;
    const sky = night ? ["#10183a", "#1b2858"] : hour < 7 ? ["#f3a67a", "#f7d39a"] : hour >= 17 ? ["#e0705a", "#f5b465"] : ["#7cc4ee", "#c3e8f7"];
    for (const x of [4, 9, 13]) {
      const px = x * T, pw = 3 * T;
      box("#e6dfcf", px, 5, pw, 21); box(sky[0], px + 2, 7, pw - 4, 9); box(sky[1], px + 2, 16, pw - 4, 8);
      if (night) for (let i = 0; i < 6; i++) box("#fff6cf", px + 4 + ((i * 17) % (pw - 8)), 8 + ((i * 5) % 12), 1, 1);
      else { box("#ffffff", px + 8, 11, 9, 2); box("#ffffff", px + 10, 10, 5, 1); box("#ffffff", px + pw - 18, 14, 8, 2); }
      box("#4d8150", px + 2, 21, pw - 4, 3); box("#e6dfcf", px + pw / 2 - 1, 5, 2, 21);
    }
    const put = (name, x, y) => g.drawImage(art[name], x * T, y * T);
    put("WHITEBOARD", 1.5, 0); put("CLOCK", 7.5, 0);
    put("DOUBLE_BOOKSHELF", 19, 0); put("LARGE_PAINTING", 22, 0); put("SMALL_PAINTING_2", 25, 0);
    put("HANGING_PLANT", 18, 9); put("CLOCK", 27, 9); put("SMALL_PAINTING", 25, 9);
    // Counter with a coffee machine, rice cooker and fruit, then the fridge
    const cx = 18 * T, cy = 11 * T;
    box("#5a3a26", cx, cy + 4, 64, 12); box("#8a5c3a", cx, cy + 5, 64, 9);
    for (let i = 0; i < 4; i++) { box("#6d4529", cx + i * 16 + 15, cy + 5, 1, 9); box("#e3c48a", cx + i * 16 + 7, cy + 8, 3, 1); }
    box("#d9d4c7", cx, cy - 1, 64, 5);
    box("#20232e", cx + 4, cy - 11, 13, 12); box("#c2504a", cx + 4, cy - 11, 13, 3); box("#0f1118", cx + 7, cy - 6, 7, 6); box("#f1ede2", cx + 9, cy - 3, 3, 3);
    box("#f1ede2", cx + 25, cy - 8, 12, 9); box("#b9b4a8", cx + 25, cy - 4, 12, 1); box("#d98032", cx + 30, cy - 2, 2, 2);
    box("#f1d04b", cx + 45, cy - 5, 5, 3); box("#c2504a", cx + 50, cy - 5, 3, 3); box("#6fae4f", cx + 54, cy - 5, 3, 3); box("#8b5a2b", cx + 44, cy - 2, 14, 3);
    box("#8e99ab", cx + 64, cy - 16, 15, 32); box("#d5dde8", cx + 65, cy - 15, 13, 30); box("#8e99ab", cx + 65, cy - 4, 13, 1);
    box("#6b7689", cx + 67, cy - 11, 1, 5); box("#6b7689", cx + 67, cy, 1, 7);
  }

  // ---------- Drawing ----------
  let scale = 1;
  function fit() {
    const wide = Math.round(view.clientWidth * devicePixelRatio);
    if (!wide || view.width === wide) return;
    view.width = wide; view.height = Math.round(wide * ROWS / COLS);
    scale = wide / (COLS * T);
  }
  const onSofa = (p) => p.pose === "sit" && p.spots.some((s) => SOFA.includes(s));
  const atTable = (p) => p.pose === "sit" && p.spots.some((s) => SEATS.includes(s));

  function drawPerson(p) {
    const pose = p.pose === "stretch" ? "type" : p.pose;
    const frame = p.pose === "walk" ? Math.floor(clock * 7) % 4 : pose === "type" ? Math.floor(clock * (p.typing ? 6 : 1.6)) % 2 : 0;
    const eyes = p.eyes === "closed" || p.blink < 0 ? "closed" : "open";
    const x = Math.round(p.x * T + (T - W) / 2), y = Math.round(p.y * T + T - H + 1 - (onSofa(p) ? 4 : 0));
    if (p.pose === "stand" || p.pose === "walk") { ctx.fillStyle = "rgba(10,10,20,.25)"; ctx.fillRect(x + 5, y + H - 4, 10, 3); }
    ctx.drawImage(sprite(p, p.dir, pose, frame, eyes), x, y);
    if (p.item && p.dir !== "up" && !atTable(p)) drawItem(p, x, y);
  }
  function drawItem(p, x, y) {
    const box = (c, dx, dy, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, h); };
    const right = p.dir !== "left", hand = right ? 14 : 3;
    const lift = p.pose !== "walk" && Math.sin(clock * 1.3 + p.pace * 20) > 0.75 ? -6 : 0; // now and then, a sip or a bite
    if (p.item === "mug") {
      box("#fdfaf2", hand, 17 + lift, 3, 4); box("#6b4226", hand, 17 + lift, 3, 1);
      if (!lift && p.pose !== "walk") box("rgba(255,255,255,.6)", hand + 1, 14 - (Math.floor(clock * 3) % 3), 1, 2);
    } else if (p.item === "book") {
      const bx = p.dir === "down" ? 6 : right ? 11 : 1;
      box("#c2504a", bx, 17, 8, 5); box("#f6f0df", bx + 1, 17, 6, 4); box("#b9a98a", bx + 4, 17, 1, 4);
    } else if (p.item === "phone") {
      box("#15171f", right ? 14 : 4, 9, 2, 4);
    } else if (p.item === "can") {
      box("#5aa0c8", hand - 1, 17, 5, 4); box("#5aa0c8", right ? hand + 4 : hand - 3, 16, 2, 2);
      if (p.pose === "stand") box("#a9dcf5", right ? hand + 5 : hand - 3, 18 + (Math.floor(clock * 8) % 4), 1, 2);
    } else if (atTable(p)) {
      const tx = right ? 20 : -7;
      if (p.item === "bowl") { box("#f6f0df", tx, 17, 7, 4); box("#ffffff", tx + 1, 16, 5, 1); box("#c9743a", tx + 2, 15, 3, 1); }
      else { box("#f6f0df", tx, 18, 7, 2); box("#b8692c", tx + 1, 16, 5, 2); }
      if (lift) box("#dfe4ec", right ? 15 : 3, 12, 2, 1);
    }
  }

  function drawPet(pet) {
    const px = Math.round(pet.x * T), py = Math.round(pet.y * T) + T - 32, walking = pet.pose === "walk";
    const beat = Math.floor(clock * (walking ? 7 : pet.happy > clock ? 6 : 1.2)) % 3;
    if (walking && (pet.dir === "left" || pet.dir === "right")) {
      ctx.save(); ctx.translate(px + 8, py);
      if (pet.dir === "left") ctx.scale(-1, 1);
      ctx.drawImage(art[pet.kind], beat * 32, 64, 32, 32, -16, 0, 32, 32);
      ctx.restore();
    } else ctx.drawImage(art[pet.kind], (walking ? 0 : 48) + beat * 16, pet.dir === "up" ? 32 : 0, 16, 32, px, py, 16, 32);
    if (pet.happy > clock) {
      const hy = py + 6 - (Math.floor(clock * 4) % 4);
      ctx.fillStyle = "#f0647c";
      for (const [dx, dy, w, h] of [[5, 0, 2, 2], [8, 0, 2, 2], [5, 1, 5, 2], [6, 3, 3, 1]]) ctx.fillRect(px + dx, hy + dy, w, h);
    }
  }

  function plate(text, cx, bottom, fill, ink, weight, px, others) {
    ctx.font = `${weight} ${px}px "Segoe UI", system-ui, sans-serif`;
    const w = ctx.measureText(text).width + px * 0.9, h = px * 1.5;
    const x = Math.max(4, Math.min(view.width - w - 4, cx - w / 2));
    let y = Math.max(4, bottom - h);
    if (others) {
      for (let hit; y > 4 && (hit = others.find((o) => x < o.x + o.w && o.x < x + w && y < o.y + h && o.y < y + h));) y = Math.max(4, hit.y - h - 2);
      others.push({ x, y, w });
    }
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = ink; ctx.fillText(text, x + w / 2, y + h / 2 + px * 0.04);
  }
  function drawWords() {
    const size = Math.max(11 * devicePixelRatio, 5.4 * scale);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const middle = (p) => (p.x * T + T / 2) * scale;
    // Names would cover each other on the sofas and at the table; the list has them.
    for (const p of staff) if (!onSofa(p) && !atTable(p)) {
      plate(p.name, middle(p), ((p.y + 1) * T + 1.5) * scale + size * 1.25, p.job ? "rgba(38,112,64,.95)" : "rgba(20,23,34,.75)", "#f3f1f8", 600, size * 0.86);
    }
    const bubbles = [];
    for (const p of [...staff].sort((a, b) => b.y - a.y)) if (p.bubble) {
      const head = ((p.y + 1) * T - H - (onSofa(p) ? 4 : 0)) * scale;
      plate(p.bubble, middle(p), onSofa(p) ? Math.min(head, (5 * T - H - 7) * scale) : head, "#fffdf6", "#23202b", 500, size, bubbles);
      if (onSofa(p)) {
        const tip = head + 2 * scale + Math.sin(clock * 8) * 0.7 * scale, x = middle(p), w = 3 * scale;
        ctx.beginPath(); ctx.moveTo(x - w, tip - w * 1.3); ctx.lineTo(x + w, tip - w * 1.3); ctx.lineTo(x, tip); ctx.closePath();
        ctx.fillStyle = "#fffdf6"; ctx.strokeStyle = "#23202b"; ctx.lineWidth = Math.max(1, scale * 0.6); ctx.stroke(); ctx.fill();
      }
    }
  }

  function draw() {
    fit();
    const hour = new Date().getHours();
    if (hour !== paintedHour) paintRooms(hour);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(back, 0, 0);
    const all = [
      ...things,
      ...staff.map((p) => ({ z: (p.y + 1) * T, draw: () => drawPerson(p) })),
      ...pets.map((q) => ({ z: (q.y + 1) * T, draw: () => drawPet(q) })),
    ].sort((a, b) => a.z - b.z);
    for (const t of all) t.draw();
    // Food goes on top of the table
    for (const p of staff) if (p.item && atTable(p)) drawItem(p, Math.round(p.x * T + (T - W) / 2), Math.round(p.y * T + T - H + 1));
    const dark = hour < 5 || hour >= 20 ? 0.34 : hour >= 18 ? 0.18 : 0;
    if (dark) {
      ctx.fillStyle = `rgba(16,18,52,${dark})`; ctx.fillRect(0, 0, COLS * T, ROWS * T);
      for (const p of staff) if (p.typing) { // the screen lights up the desk
        const [x, y] = deskOf(p), gx = (x + 0.5) * T, gy = (y - 1) * T, glow = ctx.createRadialGradient(gx, gy, 2, gx, gy, 34);
        glow.addColorStop(0, "rgba(150,255,190,.28)"); glow.addColorStop(1, "rgba(150,255,190,0)");
        ctx.fillStyle = glow; ctx.fillRect(gx - 34, gy - 34, 68, 68);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawWords();
  }

  // ---------- Work, for show ----------
  /** The page has no live data, so a few people at a time take a turn at work. */
  function changeShift(p) {
    if (clock < p.shift) return;
    if (p.job) { p.job = false; p.shift = clock + rand(70, 150); }
    else if (staff.filter((q) => q.job).length < 3) { p.job = true; p.shift = clock + rand(25, 60); }
    else p.shift = clock + rand(10, 30);
  }
  shuffle(staff).forEach((p, i) => {
    p.job = i < 2;
    p.shift = p.job ? rand(20, 40) : rand(50, 150);
    p.script = wait(i < 2 ? 0 : rand(1, 9));
  });

  // ---------- Breaks on request ----------
  function* queueForCoffee(p) { // two fit at the machine, so the others wait their turn
    p.doing = "Naghulat sa kape";
    yield* walk(p, claim(p, "stand") ?? deskOf(p));
    const giveUp = clock + 60;
    while (SPOTS.coffee.every((s) => taken.has(s)) && clock < giveUp) yield;
    release(p);
    yield* ACTIVITIES.coffee(p);
  }
  function call(what) {
    const idle = staff.filter((p) => !p.job);
    for (const g of groups) g.state = "over";
    const group = what === "chat" ? newGroup(idle.length) : null;
    for (const p of idle) {
      p.shift = Math.max(p.shift, clock + 60);
      start(p, () => (group ? join(p, group) : what === "lunch" ? ACTIVITIES.lunch(p) : queueForCoffee(p)));
    }
  }

  // ---------- Running ----------
  function tick(seconds) {
    frameTime = seconds; clock += seconds;
    for (const p of staff) { changeShift(p); update(p); }
    for (const pet of pets) pet.script.next();
    for (const g of groups) runGroup(g);
    groups = groups.filter((g) => g.state !== "over");
  }
  let before = 0, request = 0, paused = false, visible = true;
  function loop(now) {
    request = 0;
    const gone = before ? Math.min((now - before) / 1000, 0.1) : 0;
    before = now;
    if (!paused) tick(gone);
    draw();
    if (!paused) run();
  }
  function run() { if (!request && visible) request = requestAnimationFrame(loop); }

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting; before = 0;
    if (visible) run();
  });
  watcher.observe(view);
  const resizer = new ResizeObserver(run);
  resizer.observe(view);

  return {
    call,
    setPaused(value) { paused = value; before = 0; run(); },
    status: () => Object.fromEntries(staff.map((p) => [p.id, { doing: p.doing, working: p.job }])),
    tick, staff, // for testing
    stop() {
      cancelAnimationFrame(request);
      watcher.disconnect(); resizer.disconnect();
      request = -1; // a late observer must not start it again
    },
  };
}
