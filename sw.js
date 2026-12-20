/* The War Table service worker: works offline and updates itself. */
const VERSION = "6051c518";
const SHELL = "wt-shell-" + VERSION;
const IMAGES = "wt-img-v1";
const SHELL_FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon.png",
  "fonts/Cardo-Regular.woff", "fonts/CrimsonText-Regular.woff", "fonts/CrimsonText-SemiBold.woff", "fonts/CrimsonText-Italic.woff"];
const ART = ["art/abbess.webp", "art/abbot.webp", "art/alwen.webp", "art/bg-abbey.webp", "art/bg-burning.webp", "art/bg-road.webp", "art/bram.webp", "art/cap_commander.webp", "art/cap_drillmaster.webp", "art/cap_exile.webp", "art/cap_herald.webp", "art/cap_keeper.webp", "art/cap_martyr.webp", "art/cap_packleader.webp", "art/cap_recruiter.webp", "art/cap_ritualist.webp", "art/cap_undying.webp", "art/cap_veteran.webp", "art/cap_wildcaller.webp", "art/castellan.webp", "art/collector.webp", "art/corven.webp", "art/dorran.webp", "art/edris.webp", "art/garran.webp", "art/grond.webp", "art/hessa.webp", "art/i_ashglass.webp", "art/i_blackcoin.webp", "art/i_boots.webp", "art/i_bowl.webp", "art/i_bowl2.webp", "art/i_brokenseal.webp", "art/i_bulwark.webp", "art/i_candle.webp", "art/i_censer.webp", "art/i_charm.webp", "art/i_choirmask.webp", "art/i_clapper.webp", "art/i_collar.webp", "art/i_drum.webp", "art/i_fang.webp", "art/i_fetish.webp", "art/i_gateseal.webp", "art/i_gravebell.webp", "art/i_heirloom.webp", "art/i_ironseal.webp", "art/i_kettle.webp", "art/i_lantern.webp", "art/i_maptseal.webp", "art/i_maw.webp", "art/i_mirror.webp", "art/i_oakheart.webp", "art/i_paybook.webp", "art/i_pennant.webp", "art/i_redknife.webp", "art/i_ring.webp", "art/i_rivets.webp", "art/i_satchel.webp", "art/i_twinfang.webp", "art/i_warhorn.webp", "art/i_waxrel.webp", "art/i_whetstone.webp", "art/icons/arms.svg", "art/icons/bear.svg", "art/icons/beasts.svg", "art/icons/blood.svg", "art/icons/drill.svg", "art/icons/forsaken.svg", "art/icons/iron.svg", "art/icons/levy.svg", "art/icons/lone.svg", "art/icons/martyr.svg", "art/icons/pack.svg", "art/icons/plague.svg", "art/icons/rot.svg", "art/icons/undying.svg", "art/icons/untamed.svg", "art/icons/wings.svg", "art/isel.webp", "art/kestrel.webp", "art/m_bear.webp", "art/m_belleater.webp", "art/m_cutpurse.webp", "art/m_golem.webp", "art/m_hatchling.webp", "art/m_hound.webp", "art/m_marauder.webp", "art/m_recruit.webp", "art/m_tollguard.webp", "art/m_warhound.webp", "art/m_wolf.webp", "art/m_wyrm.webp", "art/maela.webp", "art/mara.webp", "art/marshal.webp", "art/matriarch.webp", "art/mirelle.webp", "art/motherwax.webp", "art/nara.webp", "art/orric.webp", "art/othren.webp", "art/pale.webp", "art/penitent.webp", "art/pitchmaster.webp", "art/rhett.webp", "art/rusk.webp", "art/saint.webp", "art/sereth.webp", "art/sistervale.webp", "art/tamsin.webp", "art/torren.webp", "art/varric.webp", "art/veska.webp", "art/warden.webp", "art/ysolda.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    await (await caches.open(SHELL)).addAll(SHELL_FILES);
    const img = await caches.open(IMAGES);
    await Promise.all(ART.map(async (u) => { if (!(await img.match(u))) try { await img.add(u); } catch (err) {} }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("wt-shell-") && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const isImg = /\.(webp|png|jpg|jpeg|svg)$/i.test(url.pathname);
  if (isImg) {
    e.respondWith((async () => {
      const c = await caches.open(IMAGES);
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    })());
    return;
  }
  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: "no-cache" });
      if (res.ok) (await caches.open(SHELL)).put(req, res.clone());
      return res;
    } catch (err) {
      return (await caches.match(req)) || (await caches.match("index.html"));
    }
  })());
});
