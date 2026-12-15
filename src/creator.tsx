import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Brand, Blessing } from "./shared";
import { clean, empty, limits, link } from "./greeting";
function Creator() {
  const [g, set] = useState(empty),
    [url, save] = useState(""),
    [note, status] = useState("");
  const shareText =
    "A Christmas blessing for you and your family. Open it and follow the light.";
  function clear() {
    save("");
    status("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      status("Link copied.");
    } catch {
      document.querySelector<HTMLInputElement>("#link")?.select();
      status("Press Ctrl+C or ⌘C to copy.");
    }
  }
  return (
    <main className="creator">
      <Brand />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            save(link(g, new URL("../", location.href).href.slice(0, -1)));
            status("Your greeting is ready.");
          } catch (error) {
            status((error as Error).message);
          }
        }}
      >
        <h1>Create a greeting</h1>
        {(["to", "from", "message"] as const).map((key) => {
          const props = {
            required: key !== "message",
            value: g[key],
            onChange: (
              e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
            ) => {
              clear();
              set({ ...g, [key]: e.target.value });
            },
          };
          return (
            <label key={key}>
              {
                {
                  to: "Recipient’s name",
                  from: "Your name",
                  message: "Personal message (optional)",
                }[key]
              }
              <small>
                {[...g[key]].length} / {limits[key]}
              </small>
              {key === "message" ? (
                <textarea
                  rows={3}
                  placeholder="Your note will appear below the Christmas blessing."
                  {...props}
                />
              ) : (
                <input {...props} />
              )}
            </label>
          );
        })}
        <p>
          Anyone with the link can read the names and message. Leave out private
          details.
        </p>
        {!url && <button className="gold">Create greeting link</button>}
        <div role="status">{note}</div>
        {url && (
          <>
            <input
              id="link"
              aria-label="Greeting link"
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
            />
            <div className="actions">
              <a href={url} target="_blank" rel="noreferrer">
                Preview journey ↗
              </a>
              <a
                href={url + "&preview=blessing"}
                target="_blank"
                rel="noreferrer"
              >
                Preview letter ↗
              </a>
              <button type="button" onClick={copy}>
                Copy link
              </button>
              <a
                href={
                  "https://wa.me/?text=" +
                  encodeURIComponent(shareText + " " + url)
                }
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp ↗
              </a>
              {typeof navigator.share === "function" && (
                <button
                  type="button"
                  onClick={() =>
                    navigator
                      .share({ text: shareText, url })
                      .catch(() =>
                        status(
                          "Sharing cancelled or unavailable. You can copy the link.",
                        ),
                      )
                  }
                >
                  Share
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  clear();
                  set({ ...empty, from: g.from });
                }}
              >
                Create another
              </button>
            </div>
          </>
        )}
      </form>
      <section>
        <span className="caption">Blessing preview</span>
        <Blessing g={clean(g)} />
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Creator />);
