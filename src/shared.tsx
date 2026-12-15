import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/source-sans-3/latin-400.css";
import "./style.css";
import type { Greeting } from "./greeting";
export function Brand() {
  return (
    <div className="brand">
      <img alt="" src={import.meta.env.BASE_URL + "star.svg"} />
      Joymass
    </div>
  );
}
export function Blessing({ g }: { g: Greeting }) {
  return (
    <article>
      <h2>
        {g.to ? (
          <>
            Dear <bdi>{g.to}</bdi>,
          </>
        ) : (
          "Dear friend,"
        )}
      </h2>
      <p>
        May the light of Christ fill your home with peace, your heart with joy,
        and your life with countless blessings.
      </p>
      <p>
        May this holy season bring you and your family closer in love, faith and
        gratitude.
      </p>
      <p>Wishing you and your family a blessed and joyful Christmas.</p>
      {g.message && (
        <p className="personal" dir="auto">
          {g.message}
        </p>
      )}
      <div className="merry">Merry Christmas</div>
      {g.from && (
        <>
          With love and prayers,
          <br />
          <em>
            <bdi>{g.from}</bdi>
          </em>
        </>
      )}
    </article>
  );
}
