"use client";

import { useEffect, useState } from "react";
import Cats from "@/components/Cats";

// all page styles live here, so this is the only file to replace
// symbol and colours (light, main, side) for each 3D icon
const ART: Record<string, [string, string, string, string]> = {
  about: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1-4 4-6 8-6s7 2 8 6", "#7ab8ff", "#2a8cff", "#1459ad"],
  links: ["M10 14l4-4M8 12l-2 2a3 3 0 0 0 4 4l2-2M16 12l2-2a3 3 0 0 0-4-4l-2 2", "#6fe3cf", "#1fb8a0", "#107565"],
  work: ["M4 8h16v11H4zM9 8V5h6v3M4 13h16", "#ffc978", "#f59a23", "#a8620c"],
  resume: ["M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6", "#d0a8ff", "#9b5cf0", "#62349e"],
  contact: ["M3 6h18v12H3zM3 7l9 7 9-7", "#ff9aa8", "#ef4f68", "#a02539"],
};

const CSS = `
:root { --bg: #434449; --card: #47484d; --soft: #c3c4c9; --blue: #2a8cff; --ease: cubic-bezier(.7,0,.2,1);
        --raise: 8px 10px 22px #0000004d, -6px -6px 18px #ffffff0d; }
body { background: var(--bg); color: #fff; font-family: var(--font-text), sans-serif; overflow: hidden; }
h1, h2, h3 { font-family: var(--font-heading), sans-serif; }
.stage { position: fixed; inset: 0 0 52px 0; overflow: clip; }
.desktop { position: absolute; display: flex; flex-direction: column; background: var(--card); border-radius: 15px; padding: 10px; box-shadow: var(--raise);
           width: min(800px, 92vw); height: 420px; left: calc(50% - min(400px, 46vw)); top: calc(50% - 210px);
           transition: left .8s var(--ease), top .8s var(--ease), width .8s var(--ease), height .8s var(--ease); }
@media (max-width: 640px) { .desktop { height: 500px; top: calc(50% - 250px); } }
.bar { display: flex; justify-content: space-between; align-items: center; background: #2f3034; border-radius: 8px;
       padding: 8px 15px; font-family: var(--font-heading), sans-serif; font-size: 20px; }
.hello { text-align: center; padding: 56px 16px; }
.hello h1 { font-size: clamp(40px, 8vw, 80px); line-height: 1.1; }
.hello h1 span, .page a, .page b { color: var(--blue); }
.hello p, .note-text { color: var(--soft); }
.icons { display: flex; flex-wrap: wrap; justify-content: center; gap: 30px; padding-bottom: 24px; }
.icon { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 80px; font-weight: 700; cursor: pointer; transition: scale .2s; }
.icon:hover, .icon:focus-visible { scale: 1.1; }
.icon span { width: 72px; height: 72px; border-radius: 18px; background: #55565c center / cover; box-shadow: var(--raise); }
/* home turns into a dock at one edge while the section glides in from the other */
.desktop .bar, .hello { max-height: 260px; overflow: hidden; transition: opacity .3s, max-height .8s var(--ease), padding .8s var(--ease); }
.stage.open .desktop { cursor: pointer; }
.stage.open .desktop .bar, .stage.open .hello { max-height: 0; padding-top: 0; padding-bottom: 0; opacity: 0; flex: 0; }
.stage.open .icons { flex: 1; flex-wrap: nowrap; align-items: center; padding: 0; gap: clamp(4px, 6vw, 90px); }
.stage.open .icon { width: 64px; padding: 2px 0; font-size: 13px; gap: 4px; }
.stage.open .icon span { width: 52px; height: 52px; border-radius: 14px; }
.stage.about .desktop, .stage.links .desktop { left: 16px; width: calc(100% - 32px); height: 110px; }
.stage.about .desktop { top: calc(100% - 126px); }
.stage.links .desktop { top: 16px; }
.stage.work .desktop, .stage.contact .desktop { top: 16px; height: calc(100% - 32px); width: 100px; }
.stage.work .desktop { left: calc(100% - 116px); }
.stage.contact .desktop { left: 16px; }
.stage.work .icons, .stage.contact .icons { flex-direction: column; justify-content: center; gap: clamp(4px, 4vh, 40px); }

.page { position: absolute; display: grid; overflow: auto; padding: 16px; visibility: hidden; transition: translate .8s var(--ease), visibility .8s; }
.page.about { inset: 0 0 134px 0; translate: 0 -120%; }
.page.links { inset: 134px 0 0 0; translate: 0 120%; }
.page.work { inset: 0 124px 0 0; translate: -120% 0; }
.page.contact { inset: 0 0 0 124px; translate: 120% 0; }
.page.open { translate: 0 0; visibility: visible; }
.sheet { margin: auto; width: min(760px, 100%); display: grid; gap: 16px; }
.sheet h2 { font-size: clamp(40px, 7vw, 72px); line-height: 1; }
.card { background: var(--card); border-radius: 16px; padding: 20px; box-shadow: var(--raise); }
.close { justify-self: end; padding: 6px 14px; border-radius: 20px; background: var(--card); cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .desktop, .desktop .bar, .hello, .page { transition: none; } }

#floor { position: fixed; left: 0; right: 0; bottom: 0; height: 52px; background: #1e9fd6; }
#c { position: fixed; left: 0; bottom: 0; width: 100%; height: 210px; pointer-events: none; image-rendering: pixelated; }
#feed { position: fixed; right: 12px; bottom: 9px; z-index: 1; padding: 4px 16px; border-radius: 20px; background: var(--bg); cursor: pointer; }
#note { display: flex; gap: 8px; }
#note input { flex: 1; min-width: 0; border-radius: 10px; background: #0003; padding: 8px 12px; }
#note button { background: var(--blue); border-radius: 10px; padding: 8px 16px; cursor: pointer; }
/* 3D icons: a stack of hard shadows makes the sides of the block */
.icon span { display: grid; place-items: center; background: linear-gradient(145deg, var(--a), var(--b));
             transform: perspective(320px) rotateX(16deg) rotateY(-14deg); transition: transform .25s, box-shadow .25s;
             box-shadow: 1px 1px 0 var(--d), 2px 2px 0 var(--d), 3px 3px 0 var(--d), 4px 4px 0 var(--d), 5px 5px 0 var(--d),
                         6px 6px 0 var(--d), 10px 14px 18px #0007, inset 2px 2px 3px #fff9, inset -2px -3px 6px #0003; }
.icon svg { width: 58%; height: 58%; fill: none; stroke: #fff; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
            filter: drop-shadow(2px 3px 0 var(--d)); }
.icon:hover, .icon:focus-visible { scale: 1; }
.icon:hover span, .icon:focus-visible span { transform: perspective(320px) translateY(-6px) scale(1.08); }
.icon:active span { transform: perspective(320px) translate(4px, 4px);
                    box-shadow: 1px 1px 0 var(--d), 2px 2px 0 var(--d), 3px 4px 8px #0007, inset 2px 2px 3px #fff9; }
@media (prefers-reduced-motion: reduce) { .icon span { transition: none; } }
.icon span { animation: bob 4s ease-in-out infinite; }
.icon:nth-child(even) span { transform: perspective(320px) rotateX(12deg) rotateY(14deg) rotate(6deg); animation-delay: -1.5s; }
.icon:nth-child(3) span { animation-delay: -2.7s; }
.icon:nth-child(even):hover span { transform: perspective(320px) translateY(-6px) scale(1.08); }
@keyframes bob { 50% { translate: 0 -7px; } }
@media (prefers-reduced-motion: reduce) { .icon span { animation: none; } }
`;

const ICONS = ["about", "links", "work", "resume", "contact"];

export default function Home() {
  const [open, setOpen] = useState("");

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen("");
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  const panel = (name: string, children: React.ReactNode) => (
    <section className={`page ${name} ${open === name ? "open" : ""}`} inert={open !== name} aria-label={name}>
      <div className="sheet">
        <button type="button" className="close" onClick={() => setOpen("")}>✕ home</button>
        <h2>{name}</h2>
        {children}
      </div>
    </section>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className={`stage ${open ? `open ${open}` : ""}`}>
        <main
          className="desktop"
          onClick={(e) => !(e.target as HTMLElement).closest("button") && setOpen("")}
        >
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
                onClick={() => (name === "resume" ? window.open("/resume.pdf", "_blank") : setOpen(name))}
              >
                <span style={{ "--a": ART[name][1], "--b": ART[name][2], "--d": ART[name][3] } as React.CSSProperties}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ART[name][0]} /></svg>
                </span>
                {name}
              </button>
            ))}
          </div>
        </main>

        {panel("about", <p className="card">A few sentences on who you are, what you study or do, and what you enjoy making.</p>)}
        {panel("links", <a className="card" href="https://github.com/tonytoes">GitHub: tonytoes</a>)}
        {panel("work", ["Project one", "Project two", "Project three"].map((p) => (
          <p key={p} className="card"><b>{p}</b><br />tools used</p>
        )))}
        {panel("contact", <>
          <a className="card" href="mailto:you@example.com">you@example.com</a>
          <p className="note-text">Or tell the cats something.</p>
          <form id="note">
            <input id="text" maxLength={40} aria-label="Message for the cats" placeholder="tell the cats something" />
            <button>send</button>
          </form>
        </>)}
      </div>

      <Cats />
    </>
  );
}