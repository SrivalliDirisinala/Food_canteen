// 12 more libraries. Each runs only if its script has loaded.
const use = (name, run) => { try { if (window[name]) run(window[name]); } catch (e) { console.log(name, e); } };

use("Typewriter", (T) => new T("#tagline", { strings: ["Hot meals.", "Quick snacks.", "Cool drinks."], autoStart: true, loop: true }));
use("particlesJS", (p) => p("particles", {
  particles: { number: { value: 50 }, color: { value: "#ffd166" }, size: { value: 3 }, line_linked: { color: "#ffffff" }, move: { speed: 2 } },
  interactivity: { detect_on: "window", events: { onhover: { enable: true, mode: "grab" }, onclick: { enable: true, mode: "push" } } }
}));
use("gsap", (g) => {
  g.from("#home .cta, #specialBtn", { y: 30, opacity: 0, duration: 0.8, stagger: 0.2 });
  $("cart").addEventListener("itemAdded", () => g.fromTo("#cart", { x: -12 }, { x: 0, ease: "elastic.out" }));
});
use("anime", (a) => $("cart").addEventListener("itemAdded", () =>
  a({ targets: "#count", scale: [2, 1], duration: 600 })));
use("Splitting", (s) => s({ target: "#home h1", by: "chars" }));
use("AOS", (a) => a.init({ duration: 900 }));
use("ScrollReveal", (s) => s().reveal(".stat", { distance: "40px", origin: "bottom", interval: 200 }));
use("simpleParallax", (P) => new P(document.querySelectorAll(".strip img"), { scale: 1.3 }));
use("VANTA", (v) => v.WAVES({ el: "#waves", color: 0x7a1740 }));
use("Rellax", (R) => new R(".rellax", { speed: 1, center: true }));
use("lottie", (l) => {                       // Lottie: order success ripple
  const still = (k) => ({ a: 0, k });
  const data = { v: "5.7.0", fr: 30, ip: 0, op: 30, w: 200, h: 200, layers: [{ ty: 4, ip: 0, op: 30, st: 0,
    ks: { p: still([100, 100]), o: { a: 1, k: [{ t: 0, s: [100] }, { t: 30, s: [0] }] },
      s: { a: 1, k: [{ t: 0, s: [20, 20] }, { t: 30, s: [100, 100] }] } },
    shapes: [{ ty: "el", p: still([0, 0]), s: still([180, 180]) }, { ty: "fl", c: still([0.18, 0.62, 0.27, 1]), o: still(100) }] }] };
  const anim = l.loadAnimation({ container: $("success"), renderer: "svg", loop: false, autoplay: false, animationData: data });
  document.addEventListener("orderPlaced", () => { $("success").hidden = false; anim.goToAndPlay(0); });
  anim.addEventListener("complete", () => $("success").hidden = true);
});
