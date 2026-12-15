import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
export function animate() {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const stage = document.querySelector<HTMLElement>(".stage")!;
    const dots = stage.querySelectorAll(".steps i");
    const control = stage.querySelector<HTMLButtonElement>(".scroll")!;
    const pointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      stage.style.setProperty(
        "--pan",
        (e.clientX / innerWidth - 0.5) * 12 + "px",
      );
    };
    window.addEventListener("pointermove", pointer);
    function build() {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      // Stable is fitted to the stage with its top edge fixed, peak at y=192/941.
      const height = Math.min(h, (w * 941) / 1672),
        roof = (height * 192) / 941;
      const y = roof - height * 0.086;
      const star = stage.querySelector<HTMLElement>(".star")!;
      const tl = gsap.timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: {
          trigger: stage.parentElement!,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            const n = [0.15, 0.365, 0.565, 0.88].filter(
              (v) => self.progress >= v,
            ).length;
            dots.forEach((dot, i) => dot.classList.toggle("active", i === n));
            control.disabled = self.progress > 0.09;
          },
        },
      });
      const point = (x: number, y: number) => ({ x: x * w, y: y * h });
      gsap.set(star, point(0.5, 0.285));
      tl.to(
        star,
        {
          motionPath: {
            path: [point(0.55, 0.235), point(0.72, 0.22), point(0.76, 0.31)],
            curviness: 1.3,
          },
          scale: 0.74,
          duration: 28,
        },
        0,
      )
        .to(
          star,
          {
            motionPath: {
              path: [point(0.59, 0.15), point(0.37, 0.18), point(0.29, 0.28)],
            },
            scale: 0.63,
            duration: 23,
          },
          28,
        )
        .to(
          star,
          {
            motionPath: { path: [point(0.39, 0.16), { x: w / 2, y }] },
            scale: 0.8,
            duration: 16,
          },
          51,
        )
        .to(
          star,
          {
            clipPath:
              "inset(0 0 " +
              Math.max(0, 50 - (100 * (roof - y)) / (0.8 * star.offsetWidth)) +
              "% 0)",
            duration: 4,
          },
          63,
        )
        .to(star, { scale: 0.37, y: 0.09 * h, duration: 12 }, 82)
        .fromTo(
          document.querySelector(".end"),
          { opacity: 0 },
          { opacity: 1, duration: 11 },
          89,
        )
        .to(".scroll", { opacity: 0, duration: 6 }, 0)
        .to(".opening", { opacity: 0, y: -28, duration: 8 }, 6)
        .to(".sky", { scale: 1.14, yPercent: -5, duration: 42 }, 0)
        .fromTo(
          ".hills",
          { yPercent: 14 },
          { opacity: 1, yPercent: 0, duration: 13 },
          10,
        )
        .to(".hills", { scale: 1.13, duration: 20 }, 23)
        .to(".hills", { opacity: 0, duration: 8 }, 40)
        .fromTo(
          ".hope",
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 6 },
          15,
        )
        .to(".hope", { opacity: 0, y: -20, duration: 6 }, 29)
        .fromTo(
          ".road",
          { scale: 1.13, yPercent: 6 },
          { opacity: 1, scale: 1.02, yPercent: 0, duration: 23 },
          25,
        )
        .to(".road", { scale: 1.09, duration: 13 }, 48)
        .fromTo(
          ".faith",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 6 },
          39,
        )
        .to(".faith", { opacity: 0, y: -15, duration: 5 }, 51)
        .to(".road", { opacity: 0, duration: 10 }, 55)
        .to(".sky", { opacity: 0.1, duration: 10 }, 55)
        .to(".stable", { opacity: 1, duration: 11 }, 56)
        .to(".warmth", { opacity: 0, duration: 9 }, 64)
        .to(".verse", { opacity: 1, duration: 5 }, 71)
        .to(".verse", { opacity: 0, duration: 5 }, 82)
        .to(".stable", { opacity: 0, duration: 14 }, 82)
        .to(".sky", { opacity: 0.36, duration: 10 }, 84)
        .to(".steps", { opacity: 0, duration: 6 }, 94);
      return tl;
    }
    let ctx = gsap.context(build, stage);
    const resize = () => {
      ctx.revert();
      ctx = gsap.context(build, stage);
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", resize);
    return () => {
      ctx.revert();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", pointer);
    };
  });
  return () => mm.revert();
}
