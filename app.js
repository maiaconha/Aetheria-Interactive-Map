(() => {
  const cfg = window.AETHERIA_CONFIG, data = window.AETHERIA_DATA, icons = window.ICONS;
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids.filter(k => k != null));
    return node;
  };
  // `image` on a marker or category is a picture that replaces the drawn icon: a file, or a name in `data.images`.
  const picture = (src, size) => Object.assign(new Image(), { src: data.images?.[src] || src, alt: "", className: size, decoding: "async", draggable: false });
  const symbol = (cat, m) => m?.image || cat.image ? picture(m?.image || cat.image, "mi") : icon(icons.marker(cat.icon));
  const icon = html => el("template", { innerHTML: html }).content.firstElementChild;

  // Saved per browser. Keep these keys so saved progress survives updates.
  const store = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem("aetheria:" + key)) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem("aetheria:" + key, JSON.stringify(value)); } catch { /* private mode */ } }
  };

  // Kinds of marker people can place themselves. `data` is the category id used when copying.
  const MINE = [
    { id: "my-chest", group: "mine", name: "My Chests", one: "Chest", data: "chest", icon: "chest", color: "#e0a03a", on: true },
    { id: "my-quest", group: "mine", name: "My Quests", one: "Quest", data: "quest", icon: "quest", color: "#ffd84a", on: true },
    { id: "mine", group: "mine", name: "My Markers", one: "Other", data: "CATEGORY", icon: "pin", color: "#ff7ab8", on: true }
  ];
  const isMine = m => MINE.some(c => c.id === m.cat);
  const groups = [...data.groups, { id: "mine", name: "Yours" }];
  const cats = [...data.categories, ...MINE];
  const catOf = Object.fromEntries(cats.map(c => [c.id, c]));
  const mine = store.get("mine", []);
  const shown = new Set(store.get("shown", cats.filter(c => c.on).map(c => c.id)));
  const closed = new Set(store.get("closed", []));
  const found = new Set(store.get("found", []));
  const opts = { size: 36, cluster: true, levels: true, hideFound: false, ...store.get("options", {}) };
  const small = () => matchMedia("(max-width: 720px)").matches;
  // A category can list plain `points: [[x, y], ...]` instead of one marker each.
  const fixed = [...data.markers, ...data.categories.flatMap(c => (c.points || []).map(([x, y]) =>
    ({ id: `${c.id}-${x}-${y}`, cat: c.id, x, y, name: c.single || c.name, level: c.level, text: c.text, source: c.source })))];
  // Optional crafting recipes: { "Item": { needs: { "Other item": count }, note } }
  const recipes = data.recipes || {};
  const uses = {};
  for (const [made, r] of Object.entries(recipes)) for (const [item, n] of Object.entries(r.needs)) (uses[item] ||= []).push([made, n]);
  const drops = m => m.drops || catOf[m.cat].drops || [];
  const groupName = Object.fromEntries(data.groups.map(g => [g.id, g.name]));
  const all = () => [...fixed, ...mine];
  const inCat = id => all().filter(m => m.cat === id);
  const title = m => m.name || catOf[m.cat].name;
  const color = m => m.color || catOf[m.cat].color;

  /* Map */
  const W = cfg.width, H = cfg.height;
  const pos = m => L.latLng(H - m.y, m.x);
  const bounds = L.latLngBounds([0, 0], [H, W]);
  const map = L.map("map", {
    crs: L.CRS.Simple, zoomControl: false, attributionControl: false,
    zoomSnap: 0.25, zoomDelta: 0.75, wheelPxPerZoomLevel: 110, minZoom: -3, maxZoom: 3,
    maxBounds: bounds.pad(0.25), maxBoundsViscosity: 0.8
  });
  const layer = L.layerGroup().addTo(map);

  // Images marked `local` are only for a copy running on your own computer.
  const onComputer = ["", "localhost", "127.0.0.1"].includes(location.hostname);
  const images = cfg.images.filter(i => onComputer || !i.local);
  function loadImage(i = 0) {
    const item = images[i];
    if (!item) return notice("The map image could not be loaded.");
    const probe = new Image();
    probe.onload = () => {
      L.imageOverlay(item.src, bounds, { alt: "Map of Aetheria" }).addTo(map);
      if (item.placeholder) notice("Placeholder drawing. The real map image is waiting for its creator's permission.");
    };
    probe.onerror = () => loadImage(i + 1);
    probe.src = item.src;
  }
  function notice(text) { $("notice").textContent = text; $("notice").hidden = false; }

  function setMinZoom() { map.setMinZoom(Math.min(0, map.getBoundsZoom(bounds))); }
  function fit() { map.fitBounds(L.latLngBounds([30, 380], [H - 50, 1370]), { animate: false }); }

  /* Markers */
  const drawn = new Map();
  let openId = null, redrawing = false;

  function divIcon(m, count) {
    const cat = catOf[m.cat], s = opts.size;
    if (cat.label) {
      return L.divIcon({ className: "region", iconSize: [120, 24], html: el("span", { className: "name", textContent: title(m) }).outerHTML });
    }
    const box = el("div");
    box.append(symbol(cat, count === 1 && m));
    if (count === 1 && m.image && !cat.image) box.append(el("i", { className: "corner" }, icon(icons.marker(cat.icon))));
    if (count > 1) box.append(el("b", { className: "badge", textContent: count }));
    else if (m.tag) box.append(el("b", { className: "level", textContent: m.tag }));
    else if (m.level && opts.levels) box.append(el("b", { className: "level", textContent: "Lv " + m.level }));
    return L.divIcon({ className: "pinned" + (count === 1 && found.has(m.id) ? " found" : ""), iconSize: [s, s], popupAnchor: [0, -s / 2], html: box.innerHTML });
  }

  // Joins markers of one category that would overlap at the current zoom.
  function cluster(list) {
    const out = [], near = opts.size * 0.8;
    for (const m of list) {
      const p = map.latLngToLayerPoint(pos(m));
      const hit = opts.cluster && m.id !== openId && out.find(c => c.items[0].id !== openId && c.p.distanceTo(p) < near);
      if (hit) hit.items.push(m); else out.push({ p, items: [m] });
    }
    return out;
  }

  function draw() {
    redrawing = true;
    layer.clearLayers(); drawn.clear();
    for (const cat of cats) {
      if (!shown.has(cat.id)) continue;
      const list = inCat(cat.id).filter(m => !(opts.hideFound && found.has(m.id) && m.id !== openId));
      const sets = cat.label ? list.map(m => ({ items: [m] })) : cluster(list);
      for (const { items } of sets) {
        const m = items[0], many = items.length > 1;
        const where = many ? L.latLngBounds(items.map(pos)).getCenter() : pos(m);
        const label = many ? `${items.length} ${cat.name}, zoom in` : title(m) + (m.level ? `, level ${m.level}` : "");
        const pin = L.marker(where, { icon: divIcon(m, items.length), title: cat.label ? "" : label, alt: label, riseOnHover: true, zIndexOffset: cat.label ? -2000 : cat.top ? 500 : 0 }).addTo(layer);
        const node = pin.getElement();
        node.style.setProperty("--c", many ? cat.color : color(m));
        node.setAttribute("aria-label", label);
        if (many) {
          pin.on("click", () => map.flyToBounds(L.latLngBounds(items.map(pos)), { padding: [90, 90], duration: 0.5, maxZoom: Math.min(3, map.getZoom() + 2) }));
        } else {
          pin.bindPopup(() => popup(m), { minWidth: 250, maxWidth: 250, autoPanPadding: [16, 16] });
          pin.on("popupopen", () => { openId = m.id; setHash(m); });
          pin.on("popupclose", () => { if (!redrawing) { openId = null; setHash(null); } });
          drawn.set(m.id, pin);
        }
      }
    }
    if (openId) drawn.get(openId)?.openPopup();
    redrawing = false;
  }

  function popup(m) {
    const cat = catOf[m.cat], own = isMine(m);
    const box = el("div", { className: "pop" });
    if (own) {
      const name = el("input", { id: "mine-name", value: m.name, maxLength: 60 });
      name.setAttribute("aria-label", "Marker name");
      name.oninput = () => { m.name = name.value; store.set("mine", mine); };
      name.onkeydown = e => { if (e.key === "Enter") map.closePopup(); };
      const kind = el("select", {}, ...MINE.map(c => el("option", { value: c.id, textContent: c.one })));
      kind.value = m.cat; kind.setAttribute("aria-label", "Marker type");
      kind.onchange = () => { m.cat = kind.value; shown.add(m.cat); store.set("shown", [...shown]); store.set("mine", mine); refresh(); };
      const note = el("textarea", { value: m.text || "", maxLength: 500, rows: 3, placeholder: "Notes" });
      note.setAttribute("aria-label", "Notes");
      note.oninput = () => { m.text = note.value; store.set("mine", mine); };
      box.append(name, kind, note);
    } else {
      const pic = m.image || cat.image;
      box.append(el("h3", {}, pic ? picture(pic, "pop-pic") : null, title(m)));
    }
    if (!own) box.append(el("p", { className: "kind", textContent: (cat.name === title(m) ? groupName[cat.group] : cat.name) + (m.level ? ` · Level ${m.level}` : "") }));
    if (m.text && !own) box.append(el("p", { textContent: m.text }));
    if (m.steps) box.append(el("ol", { className: "steps" }, ...m.steps.map(([name, text]) => el("li", {}, el("b", { textContent: name }), " ", text))));
    if (m.needs) box.append(el("p", { textContent: "Bring these to open the gate:" }), el("ul", {}, ...m.needs.map(n => el("li", { textContent: n }))));
    for (const item of drops(m)) {
      box.append(el("p", { className: "item" }, m.drops ? "Drops " : "Used for ", m.drops ? itemLink(item) : ""));
      if (uses[item]) box.append(el("ul", {}, ...uses[item].map(([made, n]) => el("li", {}, itemLink(made), el("small", { textContent: `needs ${n}` })))));
    }
    if (m.approx) box.append(el("p", { className: "warn", textContent: "Approximate position" }));

    const acts = el("div", { className: "acts" });
    if (own) {
      const del = el("button", { type: "button", textContent: "Delete" });
      del.onclick = () => { mine.splice(mine.indexOf(m), 1); store.set("mine", mine); found.delete(m.id); store.set("found", [...found]); map.closePopup(); refresh(); };
      acts.append(del);
    }
    if (!cat.label) {
      const btn = el("button", { type: "button" });
      const paint = () => { const on = found.has(m.id); btn.textContent = on ? "Found" : "Mark found"; btn.classList.toggle("done", on); btn.setAttribute("aria-pressed", on); };
      btn.onclick = () => {
        found.has(m.id) ? found.delete(m.id) : found.add(m.id);
        store.set("found", [...found]); paint(); sidebar();
        drawn.get(m.id)?.getElement()?.classList.toggle("found", found.has(m.id));
      };
      paint(); acts.append(btn);
    }
    if (!own) {
      const link = el("button", { type: "button", textContent: "Copy link" });
      link.onclick = () => copy(location.href.split("#")[0] + "#" + m.id, "Link copied");
      acts.append(link);
    }
    box.append(acts);
    const src = data.sources[m.source];
    if (src) box.append(el("p", { className: "src" }, "Source: ", el("a", { href: src.url, target: "_blank", rel: "noopener", textContent: src.label })));
    return box;
  }

  // Opens the search on an item, which lists its recipe and everything that drops it.
  function itemLink(item) {
    const b = el("button", { type: "button", className: "link", textContent: item });
    if (data.items?.[item]) b.prepend(picture(data.items[item], "item-pic"));
    b.onclick = () => { toggleSide(true); $("search").value = item; search(); $("side").scrollTop = 0; };
    return b;
  }

  function goTo(m) {
    if (!shown.has(m.cat)) { shown.add(m.cat); store.set("shown", [...shown]); }
    if (small()) toggleSide(false);
    openId = m.id;
    map.setView(pos(m), Math.max(map.getZoom(), 1), { animate: false });
    refresh();
  }
  function setHash(m) {
    const url = m && !isMine(m) ? "#" + m.id : location.pathname + location.search;
    try { history.replaceState(null, "", url); } catch { /* opened from a file */ }
  }
  function fromHash() {
    const m = fixed.find(x => x.id === location.hash.slice(1));
    if (m) goTo(m);
    return !!m;
  }

  /* Sidebar */
  function setShown(ids, on) {
    ids.forEach(id => on ? shown.add(id) : shown.delete(id));
    store.set("shown", [...shown]); refresh();
  }
  function sidebar() {
    const focus = document.activeElement?.id;
    $("groups").replaceChildren(...groups.map(g => {
      const list = cats.filter(c => c.group === g.id && (!MINE.includes(c) || inCat(c.id).length));
      if (!list.length) return "";
      const on = list.filter(c => shown.has(c.id)).length, open = !closed.has(g.id);
      const fold = el("button", { type: "button", className: "fold", id: "fold-" + g.id }, icon(icons.ui("chevron")), g.name, el("small", { textContent: `${on} / ${list.length}` }));
      fold.setAttribute("aria-expanded", open);
      fold.onclick = () => { open ? closed.add(g.id) : closed.delete(g.id); store.set("closed", [...closed]); sidebar(); };
      const eye = el("button", { type: "button", className: "group-eye", id: "eye-" + g.id }, icon(icons.ui(on ? "eye" : "eyeOff")));
      eye.setAttribute("role", "switch"); eye.setAttribute("aria-checked", on > 0); eye.setAttribute("aria-label", g.name);
      eye.onclick = () => setShown(list.map(c => c.id), !on);
      const tiles = el("div", { className: "tiles", hidden: !open }, ...list.map(c => {
        const items = inCat(c.id), got = items.filter(m => found.has(m.id)).length;
        const tile = el("button", { type: "button", className: "tile", id: "cat-" + c.id }, symbol(c), el("span", { textContent: c.name }), el("small", { textContent: got ? `${got}/${items.length}` : items.length }));
        tile.style.setProperty("--c", c.color);
        tile.setAttribute("role", "switch"); tile.setAttribute("aria-checked", shown.has(c.id));
        tile.onclick = () => setShown([c.id], !shown.has(c.id));
        return tile;
      }));
      return el("section", { className: "group" }, el("div", { className: "group-head" }, fold, eye), tiles);
    }));
    if (focus) $(focus)?.focus();
  }
  function search() {
    const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const words = plain($("search").value).split(/\s+/).filter(Boolean);
    $("groups").hidden = !!words.length; $("results").hidden = !words.length;
    if (!words.length) return;
    const hits = all().filter(m => {
      const hay = plain([title(m), catOf[m.cat].name, m.level ? `level ${m.level} lv ${m.level}` : "", m.text, ...(m.needs || []), ...(m.steps || []).flat(), ...drops(m)].join(" "));
      return words.every(w => hay.includes(w));
    });
    // Identical spots, such as every Copper Ore, become one result.
    const many = cats.filter(c => c.points && hits.some(m => m.cat === c.id));
    const named = m => words.every(w => plain(title(m)).includes(w));
    // Spots with the words in their name come before spots that only mention them.
    const single = hits.filter(m => !catOf[m.cat].points || (m.name !== catOf[m.cat].name && named(m))).sort((a, b) => named(b) - named(a));
    const made = Object.keys(recipes).filter(name => words.every(w => plain(name).includes(w)));
    const cards = made.slice(0, 8).map(name => el("div", { className: "recipe" }, el("h3", {}, data.items?.[name] ? picture(data.items[name], "item-pic") : null, name),
      el("ul", {}, ...Object.entries(recipes[name].needs).map(([item, n]) => el("li", {}, `${n} `, itemLink(item)))),
      recipes[name].note ? el("p", { textContent: recipes[name].note }) : null));
    $("results").replaceChildren(...cards, ...(hits.length ? [...many.map(c => {
      const b = el("button", { type: "button", className: "result" }, symbol(c), el("span", {}, c.name, el("small", { textContent: `Show all ${inCat(c.id).length} spots on the map` })));
      b.style.setProperty("--c", c.color);
      b.onclick = () => { if (small()) toggleSide(false); setShown([c.id], true); map.fitBounds(L.latLngBounds(inCat(c.id).map(pos)), { padding: [60, 60], maxZoom: 1 }); };
      return b;
    }), ...single.slice(0, 60).map(m => {
      const b = el("button", { type: "button", className: "result" }, symbol(catOf[m.cat], m), el("span", {}, title(m), el("small", { textContent: catOf[m.cat].name + (m.level ? ` · Level ${m.level}` : "") })));
      b.style.setProperty("--c", color(m));
      b.onclick = () => goTo(m);
      return b;
    })] : made.length ? [] : [el("p", { textContent: "No results" })]));
  }
  function refresh() { sidebar(); search(); draw(); }

  /* Buttons */
  let toastTimer;
  function toast(text) { $("toast").textContent = text; $("toast").classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 2200); }
  async function copy(text, done) {
    try { await navigator.clipboard.writeText(text); toast(done); }
    catch { toast("Your browser blocked copying"); }
  }
  function toggleSide(open = document.body.classList.contains("side-closed")) {
    document.body.classList.toggle("side-closed", !open);
    $("menu").setAttribute("aria-expanded", open);
    map.invalidateSize({ pan: false });
  }
  function togglePanel(which) {
    for (const [btn, panel, attr] of [["edit", "edit-panel", "aria-pressed"], ["settings", "settings-panel", "aria-expanded"]]) {
      const open = btn === which && $(panel).hidden;
      $(panel).hidden = !open; $(btn).setAttribute(attr, open);
    }
    document.body.classList.toggle("placing", !$("edit-panel").hidden);
  }

  $("menu").append(icon(icons.ui("menu")));
  $("search-icon").append(icon(icons.ui("search")));
  $("show-all").prepend(icon(icons.ui("eye")));
  $("hide-all").prepend(icon(icons.ui("eyeOff")));
  $("edit").append(icon(icons.ui("pencil")));
  $("settings").append(icon(icons.ui("gear")));
  $("zoom-in").append(icon(icons.ui("plus")));
  $("zoom-out").append(icon(icons.ui("minus")));
  $("zoom-fit").append(icon(icons.ui("fit")));
  $("copy-code").append(icon(icons.ui("copy")), cfg.islandCode);
  const out = (href, text) => el("a", { href, target: "_blank", rel: "noopener", textContent: text });
  $("credits").append("Play the island: ", out(cfg.islandUrl, "Aetheria by CooliSushi"), ". Locations from: ",
    ...Object.values(data.sources).flatMap((s, i) => [i ? ", " : "", out(s.url, s.label)]), ".");

  $("menu").onclick = () => toggleSide();
  $("copy-code").onclick = () => copy(cfg.islandCode, "Island code copied");
  $("show-all").onclick = () => setShown(cats.map(c => c.id), true);
  $("hide-all").onclick = () => setShown(cats.map(c => c.id), false);
  $("search").oninput = search;
  $("edit").onclick = () => togglePanel("edit");
  $("settings").onclick = () => togglePanel("settings");
  $("zoom-in").onclick = () => map.zoomIn();
  $("zoom-out").onclick = () => map.zoomOut();
  $("zoom-fit").onclick = fit;
  $("new-kind").append(...MINE.map(c => el("option", { value: c.id, textContent: c.one })));
  $("copy-mine").onclick = () => mine.length
    ? copy(mine.map(m => "{ " + Object.entries({ id: m.id, cat: catOf[m.cat].data, x: m.x, y: m.y, name: m.name, ...(m.text ? { text: m.text } : {}) }).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ") + " }").join(",\n"), "Markers copied")
    : toast("You have no markers yet");

  $("set-size").value = opts.size;
  $("set-cluster").checked = opts.cluster;
  $("set-levels").checked = opts.levels;
  $("set-found").checked = opts.hideFound;
  $("settings-panel").oninput = () => {
    Object.assign(opts, { size: +$("set-size").value, cluster: $("set-cluster").checked, levels: $("set-levels").checked, hideFound: $("set-found").checked });
    store.set("options", opts); applySize(); draw();
  };
  $("reset-found").onclick = () => {
    const before = [...found];
    if (!before.length) return toast("Nothing is marked as found");
    found.clear(); store.set("found", []); refresh(); toast("Found markers reset");
  };
  // A backup is text, so it also works where the browser blocks downloads.
  // Restoring only adds: nothing already saved in this browser is changed or removed.
  function readBackup(text) {
    let b;
    try { b = JSON.parse(text); } catch { return null; }
    if (b?.app !== "aetheria-map" || !Array.isArray(b.found) || !Array.isArray(b.mine)) return null;
    const str = (v, max) => typeof v === "string" ? v.slice(0, max) : "";
    return {
      found: b.found.filter(id => typeof id === "string"),
      mine: b.mine.filter(m => m && /^mine-\w+$/.test(m.id) && isMine(m) && m.x >= 0 && m.x <= W && m.y >= 0 && m.y <= H)
        .map(m => ({ id: m.id, cat: m.cat, x: +m.x, y: +m.y, name: str(m.name, 60), text: str(m.text, 500) }))
    };
  }
  $("backup-copy").onclick = () => {
    if (!found.size && !mine.length) return toast("There is nothing to back up yet");
    const text = JSON.stringify({ app: "aetheria-map", version: 1, found: [...found], mine });
    // Also shown in the box, to copy by hand if the browser blocks copying.
    $("backup-text").value = text;
    copy(text, "Backup copied");
  };
  $("backup-restore").onclick = () => {
    const b = readBackup($("backup-text").value.trim());
    if (!b) return toast("That is not a backup from this map");
    const before = found.size, have = new Set(mine.map(m => m.id));
    b.found.forEach(id => found.add(id));
    const added = b.mine.filter(m => !have.has(m.id) && have.add(m.id));
    mine.push(...added);
    added.forEach(m => shown.add(m.cat));
    store.set("found", [...found]); store.set("mine", mine); store.set("shown", [...shown]);
    $("backup-text").value = ""; refresh();
    toast(`Restored: ${found.size - before} found, ${added.length} of your markers`);
  };
  function applySize() { document.documentElement.style.setProperty("--size", opts.size + "px"); }

  map.on("mousemove", e => { if (!$("edit-panel").hidden) $("coords").textContent = `Position: x ${Math.round(e.latlng.lng)}, y ${Math.round(H - e.latlng.lat)}`; });
  map.on("click", e => {
    if ($("edit-panel").hidden || !bounds.contains(e.latlng)) return;
    const cat = $("new-kind").value;
    const m = { id: "mine-" + Date.now().toString(36), cat, x: Math.round(e.latlng.lng), y: Math.round(H - e.latlng.lat), name: cat === "mine" ? "My marker" : catOf[cat].one };
    mine.push(m); store.set("mine", mine); shown.add(cat); store.set("shown", [...shown]);
    openId = m.id; refresh(); $("mine-name")?.select();
  });
  addEventListener("keydown", e => {
    const typing = /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== "checkbox" && e.target.type !== "range";
    if (e.key === "/" && !typing) { e.preventDefault(); toggleSide(true); $("search").focus(); }
    if (e.key === "Escape") {
      if (e.target.id === "search" && $("search").value) { $("search").value = ""; search(); }
      else if (!$("edit-panel").hidden) togglePanel("edit");
      else if (!$("settings-panel").hidden) togglePanel("settings");
    }
  });
  addEventListener("hashchange", fromHash);
  new ResizeObserver(() => { map.invalidateSize({ pan: false }); setMinZoom(); }).observe($("map"));

  /* Start */
  applySize();
  if (small()) toggleSide(false);
  setMinZoom(); fit(); loadImage();
  if (small()) map.setView([H - 470, 800], map.getZoom() + 0.75, { animate: false });
  map.on("zoomend", draw); // after the first view: markers have no element before it
  sidebar();
  if (!fromHash()) draw();
})();
