const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Portada y cinta
document.querySelectorAll(".vitrina img").forEach((img, i) => img.src = `img/bolso${[3, 14, 6][i]}.jpeg`);
$(".cinta div").innerHTML = "<span>Pedidos por WhatsApp</span><span>Elige tu material</span><span>YeniFashionNic</span>".repeat(6);

// Redes y local (solo si están configurados)
const redes = Object.entries(REDES).filter(([, url]) => url);
if (redes.length) {
  $("#redes").hidden = false;
  $("#redes div").innerHTML = redes.map(([n, url]) => `<a href="${url}" target="_blank" rel="noopener">${n}</a>`).join("");
}
if (LOCAL.lat && LOCAL.lng) {
  const pos = `${LOCAL.lat},${LOCAL.lng}`;
  $("#tienda").hidden = false;
  $("#tienda p").textContent = [LOCAL.direccion, LOCAL.horario].filter(Boolean).join(". ");
  $("#tienda iframe").src = `https://maps.google.com/maps?q=${pos}&z=18&output=embed`;
  $("#tienda a").href = `https://www.google.com/maps/dir/?api=1&destination=${pos}`;
}

// Aparición al hacer scroll
const vistos = new Set();
const ver = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("visto");
  if (e.target.dataset.id) vistos.add(e.target.dataset.id);
  ver.unobserve(e.target);
}), {threshold: .12});
function preparar() {
  document.querySelectorAll("#productos article").forEach((a, i) => {
    a.classList.add("rv");
    a.style.setProperty("--d", (i % 4) * 90 + "ms");
    vistos.has(a.dataset.id) ? a.classList.add("visto") : ver.observe(a);
  });
}
new MutationObserver(preparar).observe($("#productos"), {childList: true});
$("#filtros").addEventListener("click", () => vistos.clear(), true);
preparar();
document.querySelectorAll(".bloque").forEach(b => ver.observe(b));

// Barra de progreso, cabecera y parallax
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progreso").style.transform = `scaleX(${max ? scrollY / max : 0})`;
  $("header").classList.toggle("baja", scrollY > 30);
  if (!quieto && scrollY < 900) $(".vitrina").style.translate = `0 ${scrollY * .12}px`;
}, {passive: true});

// La portada sigue al mouse
$(".hero").addEventListener("pointermove", e => {
  if (quieto || e.pointerType !== "mouse") return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  document.querySelectorAll(".vitrina img").forEach((img, i) => img.style.translate = `${x * (i + 1) * 14}px ${y * (i + 1) * 14}px`);
});

// Rebote del contador al cambiar la bolsa
new MutationObserver(() => $("#contador").animate([{scale: 1}, {scale: 1.6}, {scale: 1}], {duration: quieto ? 0 : 400}))
  .observe($("#contador"), {childList: true});

// Entrada: el anillo se dibuja alrededor del logo y el nombre se traza letra por letra
const intro = $("#intro");
if (quieto || sessionStorage.getItem("intro")) intro.remove();
else {
  sessionStorage.setItem("intro", "1");
  const fin = () => { intro.classList.add("fuera"); setTimeout(() => intro.remove(), 900); };
  intro.onclick = fin;
  Promise.race([document.fonts.load("70px 'Great Vibes'"), new Promise(r => setTimeout(r, 1500))]).finally(() => {
    $("#intro text").innerHTML = [..."YeniFashionNic"].map((l, i) => `<tspan style="animation-delay:${.5 + i * .16}s">${l}</tspan>`).join("");
    setTimeout(fin, 4600);
  });
}

// TikTok
const ids = VIDEOS.map(u => u.match(/video\/(\d+)/)?.[1]).filter(Boolean);
if (ids.length) $("#videos div").innerHTML = ids.map(id => `<iframe src="https://www.tiktok.com/player/v1/${id}" title="Video de TikTok" loading="lazy" allow="fullscreen"></iframe>`).join("");
else {
  $("#videos div").innerHTML = `<blockquote class="tiktok-embed" cite="${REDES.TikTok}" data-unique-id="yenifashionnic" data-embed-type="creator"><section><a href="${REDES.TikTok}" target="_blank" rel="noopener">Ver @yenifashionnic en TikTok</a></section></blockquote>`;
  document.body.append(Object.assign(document.createElement("script"), {src: "https://www.tiktok.com/embed.js", async: true}));
}
