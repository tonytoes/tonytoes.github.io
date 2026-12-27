"use client";

import { useEffect, useState } from "react";
import Cats from "@/components/Cats";

const ICONS = ["about", "links", "work", "resume", "contact"];

export default function Home() {
  const [open, setOpen] = useState("");

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen("");
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  const panel = (name: string, children: React.ReactNode) => (
    <section className={`window ${open === name ? "open" : ""}`} inert={open !== name} aria-label={name}>
      <div className="bar">
        {name}
        <button type="button" aria-label="Close" onClick={() => setOpen("")}>✕</button>
      </div>
      <div className="content">{children}</div>
    </section>
  );

  return (
    <>
      <main className="desktop">
        <div className="bar">home</div>
        <div className="hello">
          <h1>hi! <span>i’m tony</span></h1>
          <p>developer, gamer, and reader</p>
        </div>
        <div className="icons">
          {ICONS.map((name) => (
            <button
              key={name}
              type="button"
              className="icon"
              onClick={() =>
                name === "resume" ? window.open("/resume.pdf", "_blank") : setOpen(name)
              }
            >
              {/* your images go in public/photos/ */}
              <span style={{ backgroundImage: `url(/photos/icon_${name === "resume" ? "faq" : name}.webp)` }} />
              {name}
            </button>
          ))}
        </div>
      </main>

      {panel("about", <p>A few sentences on who you are, what you study or do, and what you enjoy making.</p>)}
      {panel("links", <a href="https://github.com/tonytoes">GitHub: tonytoes</a>)}
      {panel("work", ["Project one", "Project two", "Project three"].map((p) => (
        <p key={p}><b>{p}</b><span>tools used</span></p>
      )))}
      {panel("contact", <>
        <a href="mailto:you@example.com">you@example.com</a>
        <p className="note-text">Or tell the cats something.</p>
        <form id="note">
          <input id="text" maxLength={40} aria-label="Message for the cats" placeholder="tell the cats something" />
          <button>send</button>
        </form>
      </>)}

      <Cats />
    </>
  );
}