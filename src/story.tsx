import { createRoot } from "react-dom/client";
import { useLayoutEffect, useState } from "react";
import { Brand, Blessing } from "./shared";
import { read } from "./greeting";
import { Sound } from "./music";
import { animate } from "./timeline";
function Star() {
  return (
    <div className="star" aria-hidden="true">
      <svg viewBox="-150 -150 300 300">
        <defs>
          <radialGradient id="halo">
            {[
              ["0%", "1"],
              ["6%", ".92"],
              ["15%", ".49"],
              ["32%", ".20"],
              ["65%", ".06"],
              ["100%", "0"],
            ].map(([offset, opacity]) => (
              <stop
                key={offset}
                offset={offset}
                stopColor="#ffcd78"
                stopOpacity={opacity}
              />
            ))}
          </radialGradient>
        </defs>
        <circle r="150" fill="url(#halo)" />
        <g fill="#ffe1a0">
          {Array.from({ length: 32 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 11.25 + ")"}
              opacity={i % 4 ? 0.38 : 0.85}
              d={
                "M-1.2 0 L0 -" +
                (i % 4 ? 25 + ((i * 17) % 31) : 65) +
                " L1.2 0Z"
              }
            />
          ))}
        </g>
        <path
          fill="#fff5ca"
          d="M0 -98 Q2 -10 5 -6 L41 -41 L7 -4 Q12 -2 97 0 Q12 2 7 4 L41 41 L5 6 Q2 12 0 128 Q-2 12 -5 6 L-41 41 L-7 4 Q-12 2 -97 0 Q-12 -2 -7 -4 L-41 -41 L-5 -6 Q-2 -10 0 -98"
        />
        <circle r="7" fill="white" />
      </svg>
    </div>
  );
}
function Story() {
  const [g, set] = useState(() => read(new URL(location.href)));
  useLayoutEffect(() => {
    const update = () => set(read(new URL(location.href)));
    window.addEventListener("hashchange", update);
    const cleanup = animate();
    const remember = () => {
      try {
        sessionStorage.setItem(
          "joymass-position",
          String(scrollY / innerHeight),
        );
      } catch {
        /* storage disabled */
      }
    };
    window.addEventListener("pagehide", remember);
    const navigation = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    if (navigation?.type === "reload") {
      try {
        const pos = Number(sessionStorage.getItem("joymass-position"));
        if (pos > 0)
          requestAnimationFrame(() => window.scrollTo(0, innerHeight * pos));
      } catch {
        /* Native scroll restoration remains available. */
      }
    }
    return () => {
      cleanup();
      window.removeEventListener("pagehide", remember);
      window.removeEventListener("hashchange", update);
    };
  }, []);
  return (
    <>
      <header>
        <Brand />
        <Sound />
      </header>
      <main>
        <div className="track">
          <section className="stage" aria-label="The Light of Christmas">
            <div className="sky layer" />
            <div className="hills layer" />
            <div
              className="road layer"
              role="img"
              aria-label="A shepherd watches three travellers follow the road to Bethlehem."
            />
            <div
              className="stable layer"
              role="img"
              aria-label="Mary, Joseph, shepherds and three Magi gather around the infant Jesus in a manger."
            >
              <div className="warmth" />
            </div>
            <Star />
            <h1 className="line opening">
              On a silent night,
              <br />
              <em>a light appeared in the darkness.</em>
            </h1>
            <p className="line hope">
              A light that carried a promise
              <br />
              of <em>hope, peace and everlasting love.</em>
            </p>
            <p className="line faith">
              Through the stillness of the night,
              <br />
              <em>faith led hearts towards a miracle.</em>
            </p>
            <blockquote className="line verse">
              “For unto us a child is born, unto us a son is given…”
              <cite className="caption">Isaiah 9:6 · KJV</cite>
            </blockquote>
            <button
              className="scroll caption"
              onClick={() =>
                window.scrollTo({
                  top: document.querySelector(".track")!.clientHeight * 0.23,
                  behavior: "smooth",
                })
              }
            >
              Scroll to follow the light
              <span />
            </button>
            <div className="steps" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => (
                <i key={n} />
              ))}
            </div>
          </section>
        </div>
        <section className="end">
          <Blessing g={g} />
          <button
            className="caption"
            onClick={() => {
              window.scrollTo(0, 0);
              document.querySelector<HTMLButtonElement>(".sound")?.focus();
            }}
          >
            ↺　Experience again
          </button>
        </section>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Story />);
