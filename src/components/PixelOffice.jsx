import { useEffect, useRef, useState } from "react";
import { employees } from "@/constants/company";
import { cn } from "@/lib/utils";
import { loadArt, openOffice } from "@/office/scene";
import { PEOPLE, sprite, W } from "@/office/people";

const CALLS = [
  { what: "chat", label: "Chismis ta!", hint: "Call everyone who is free to the sala for a chat" },
  { what: "coffee", label: "Kape sa ta!", hint: "Call a coffee break" },
  { what: "lunch", label: "Mangaon ta!", hint: "Call everyone who is free to eat" },
];

const Face = ({ id }) => {
  const ref = useRef(null);
  useEffect(() => {
    const person = PEOPLE.find((p) => p.id === id);
    const pen = ref.current.getContext("2d");
    pen.clearRect(0, 0, W, 20);
    pen.drawImage(sprite(person, "down", "stand", 0), 0, 0);
  }, [id]);
  return (
    <canvas
      ref={ref}
      width={W}
      height={20}
      aria-hidden="true"
      className="size-10 shrink-0 [image-rendering:pixelated]"
    />
  );
};

/** The animated office, with a card for each person in it. */
export const PixelOffice = () => {
  const view = useRef(null);
  const office = useRef(null);
  const [status, setStatus] = useState({});
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const startPaused = useRef(paused);

  useEffect(() => {
    let closed = false;
    let timer;
    loadArt()
      .then((art) => {
        if (closed) return;
        const opened = openOffice(view.current, art);
        opened.setPaused(startPaused.current);
        office.current = opened;
        const read = () =>
          setStatus((old) => {
            const now = opened.status();
            return JSON.stringify(old) === JSON.stringify(now) ? old : now;
          });
        read();
        timer = setInterval(read, 500);
      })
      .catch((error) => console.error("The office could not open:", error));
    return () => {
      closed = true;
      clearInterval(timer);
      office.current?.stop();
      office.current = null;
    };
  }, []);

  const pause = (value) => {
    startPaused.current = value;
    setPaused(value);
    office.current?.setPaused(value);
  };

  const button =
    "rounded-md border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:border-primary cursor-pointer";

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {CALLS.map(({ what, label, hint }) => (
          <button
            key={what}
            type="button"
            title={hint}
            className={button}
            onClick={() => {
              if (paused) pause(false);
              office.current?.call(what);
            }}
          >
            <span lang="ceb">{label}</span>
            <span className="sr-only"> {hint}</span>
          </button>
        ))}
        <button type="button" className={button} onClick={() => pause(!paused)}>
          {paused ? "Play" : "Pause"}
        </button>
      </div>

      <canvas
        ref={view}
        role="img"
        aria-label="Animated pixel office with desks, a living room and a pantry, where the employees work, eat and chat."
        className="block w-full aspect-[480/304] rounded-lg border border-border bg-[#141722]"
      />

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {employees.map(({ id, nickname, role, job, handsOver }) => {
          const now = status[id];
          return (
            <li key={id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex min-w-0 items-center gap-3">
                <Face id={id} />
                <div className="min-w-0">
                  <h3>
                    <span className="font-semibold">{nickname}</span>{" "}
                    <span className="text-sm text-muted-foreground">{role}</span>
                  </h3>
                  <p
                    lang="ceb"
                    aria-hidden="true"
                    className={cn(
                      "min-h-5 truncate text-sm",
                      now?.working ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {now?.doing}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm">{job}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Hands over: {handsOver}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
