import React, { useEffect, useState as state } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import Markdown from "react-markdown";
import {
  Layers,
  BookOpen,
  ChartNoAxesColumn,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Search,
  Trash2,
  X,
  Bookmark,
  LayoutGrid,
  Library,
  Flag,
  PlayCircle,
} from "lucide-react";
import { demo } from "./demo";
import { Cover, Landscape } from "./art";
import "./style.css";
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } =
  import.meta.env;
const db = url && key && createClient(url, key);
const pct = (c) =>
  Math.round(
    (100 * c.content.modules.filter((_, i) => c.progress[i]?.done).length) /
      c.content.modules.length,
  );
function Bar({ c }) {
  return (
    <div className="flex items-center gap-3 text-xs font-semibold">
      <div className="track">
        <div style={{ width: pct(c) + "%" }} />
      </div>
      {pct(c)}%
    </div>
  );
}
function Quiz({ items, save }) {
  const [answers, set] = state({}),
    [score, result] = state(null);
  return (
    <section>
      <h2>Quick quiz</h2>
      {items.map((q, i) => (
        <fieldset key={i}>
          <legend>{q.question}</legend>
          {q.options.map((o, j) => (
            <label key={j}>
              <input
                type="radio"
                name={"q" + i}
                checked={answers[i] === j}
                disabled={score !== null}
                onChange={() => set({ ...answers, [i]: j })}
              />{" "}
              {o}
            </label>
          ))}
          {score !== null && (
            <p>
              <b>
                {answers[i] === q.correct
                  ? "Correct"
                  : "Answer · " + q.options[q.correct]}
              </b>{" "}
              {q.explanation}
            </p>
          )}
        </fieldset>
      ))}
      {score === null ? (
        <button
          className="dark"
          disabled={Object.keys(answers).length !== items.length}
          onClick={() => {
            const n = Math.round(
              (100 * items.filter((q, i) => answers[i] === q.correct).length) /
                items.length,
            );
            result(n);
            save({ score: n });
          }}
        >
          Check answers
        </button>
      ) : (
        <button
          onClick={() => {
            result(null);
            set({});
          }}
        >
          Score {score}% · Retry
        </button>
      )}
    </section>
  );
}
function App() {
  const [session, login] = state(null);
  useEffect(() => {
    if (db) {
      const { data } = db.auth.onAuthStateChange((_, s) => login(s));
      return () => data.subscription.unsubscribe();
    }
  }, []);
  return <Workspace key={session?.user.id || "demo"} session={session} />;
}
function Workspace({ session }) {
  const [courses, set] = state(() =>
      session
        ? []
        : JSON.parse(localStorage.getItem("library") || "null") || demo,
    ),
    [id, select] = state(null),
    [idx, move] = state(0),
    [page, go] = state("Dashboard"),
    [search, find] = state(""),
    [modal, show] = state(""),
    [error, warn] = state(""),
    [busy, wait] = state(false);
  useEffect(() => {
    if (session)
      db.from("courses")
        .select()
        .order("created_at", { ascending: false })
        .then(({ data, error }) => (error ? warn(error.message) : set(data)));
  }, []);
  function store(list) {
    set(list);
    if (!session) localStorage.setItem("library", JSON.stringify(list));
  }
  const c = courses.find((x) => x.id === id),
    lesson = c?.content.modules[idx];
  async function change(x, progress) {
    if (session) {
      const table = db.from("courses");
      const { error } = await (
        progress ? table.update({ progress }) : table.delete()
      ).eq("id", x.id);
      if (error) {
        warn(error.message);
        return;
      }
    }
    store(
      progress
        ? courses.map((a) => (a.id === x.id ? { ...a, progress } : a))
        : courses.filter((a) => a.id !== x.id),
    );
    if (!progress) select(null);
  }
  function save(values) {
    change(c, {
      ...c.progress,
      [idx]: { ...c.progress[idx], ...values },
      last: Date.now(),
    });
  }
  function open(x) {
    select(x.id);
    move(
      Math.max(
        0,
        x.content.modules.findIndex((_, i) => !x.progress[i]?.done),
      ),
    );
    window.scrollTo(0, 0);
  }
  function dialog(value) {
    warn("");
    show(value);
  }
  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    wait(true);
    warn("");
    try {
      if (modal !== "Create course") {
        const { data, error } =
          await db.auth[modal === "Sign in" ? "signInWithPassword" : "signUp"](
            f,
          );
        if (error) throw error;
        if (!data.session) warn("Check your email to confirm your account.");
        else dialog("");
        return;
      }
      let x;
      if (session) {
        const r = await fetch("/api/generate-course", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + session.access_token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ...f, videos: !!f.videos }),
        });
        x = await r.json();
        if (!r.ok)
          throw Error(
            typeof x.detail === "string"
              ? x.detail
              : "Check the course details.",
          );
      } else {
        const modules = demo
          .flatMap((d) => d.content.modules)
          .filter((_, i) => f[i]);
        if (!modules.length) throw Error("Choose at least one lesson.");
        x = {
          id: crypto.randomUUID(),
          progress: {},
          content: {
            title: f.topic,
            modules,
            level: "Custom",
            days: +f.days,
            videos: true,
          },
        };
      }
      store([x, ...courses]);
      dialog("");
      go("My courses");
      find("");
      open(x);
    } catch (err) {
      warn(err.message);
    } finally {
      wait(false);
    }
  }
  const dashboard = page === "Dashboard" && !search;
  const hero =
    dashboard &&
    courses
      .filter((a) => pct(a) < 100)
      .sort((a, b) => (b.progress.last || 0) - (a.progress.last || 0))[0];
  const list = courses.filter(
    (x) =>
      x !== hero &&
      x.content.title.toLowerCase().includes(search.toLowerCase()) &&
      (page !== "Saved" || x.progress.saved) &&
      (page !== "Completed" || pct(x) === 100),
  );
  return (
    <>
      <aside>
        <strong>
          <Layers size={29} color="#ef592c" strokeWidth={3} />
          LearnForge<sup>AI</sup>
        </strong>
        <nav>
          {[
            [LayoutGrid, "Dashboard"],
            [Library, "My courses"],
            [Bookmark, "Saved"],
            [Flag, "Completed"],
          ].map(([Icon, name]) => (
            <button
              key={name}
              className={page === name ? "active" : ""}
              onClick={() => {
                go(name);
                select(null);
                find("");
              }}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <footer>
          <div className="avatar">
            {session ? session.user.email[0].toUpperCase() : "D"}
          </div>
          <div className="truncate">
            {session?.user.email || "Demo learner"}
            {db ? (
              <button
                onClick={() =>
                  session ? db.auth.signOut() : dialog("Sign in")
                }
              >
                {session ? "Sign out" : "Sign in"}
              </button>
            ) : (
              <small>Saved on this device</small>
            )}
          </div>
        </footer>
      </aside>
      <main>
        {!modal && error && <p role="alert">{error}</p>}
        {c ? (
          <>
            <header>
              <button onClick={() => select(null)}>
                <ArrowLeft />
                Back to {page.toLowerCase()}
              </button>
              <button
                onClick={() => {
                  if (confirm("Delete this course?")) change(c, null);
                }}
              >
                <Trash2 />
                Delete
              </button>
            </header>
            <h1>{c.content.title}</h1>
            <Bar c={c} />
            <div className="reader">
              <div>
                {c.content.modules.map((m, i) => (
                  <button
                    className={i === idx ? "active" : ""}
                    key={i}
                    onClick={() => move(i)}
                  >
                    {c.progress[i]?.done ? "✓" : i + 1} · {m.title}{" "}
                    {c.progress[i]?.score != null &&
                      " · " + c.progress[i].score + "%"}
                  </button>
                ))}
              </div>
              <article key={idx}>
                <small>
                  LESSON {idx + 1} OF {c.content.modules.length}
                </small>
                <h2>{lesson.title}</h2>
                <Markdown disallowedElements={["img"]}>
                  {lesson.content}
                </Markdown>
                {lesson.video && (
                  <iframe
                    className="w-full aspect-video"
                    title="Lesson video"
                    src={
                      "https://www.youtube-nocookie.com/embed/" +
                      encodeURIComponent(lesson.video)
                    }
                    allowFullScreen
                  />
                )}
                {c.content.videos && (
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={
                      "https://www.youtube.com/results?search_query=" +
                      encodeURIComponent(lesson.query)
                    }
                  >
                    Find videos on YouTube ↗
                  </a>
                )}
                <Quiz items={lesson.quiz} save={save} />
                <header>
                  <button disabled={!idx} onClick={() => move(idx - 1)}>
                    Previous
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      save({ done: true });
                      if (idx + 1 < c.content.modules.length) move(idx + 1);
                      else select(null);
                      scrollTo(0, 0);
                    }}
                  >
                    {idx + 1 === c.content.modules.length
                      ? "Finish lesson"
                      : "Complete & next"}
                    <ArrowRight />
                  </button>
                </header>
              </article>
            </div>
          </>
        ) : (
          <>
            <header>
              <h1>{page}</h1>
              <button
                className="primary"
                onClick={() => dialog("Create course")}
              >
                <Sparkles />
                Create course
              </button>
            </header>
            {hero && (
              <div className="hero">
                <Landscape />
                <div className="copy">
                  <b>
                    <PlayCircle size={16} /> CONTINUE LEARNING
                  </b>
                  <h2>{hero.content.title}</h2>
                  <p>
                    Lesson{" "}
                    {hero.content.modules.findIndex(
                      (_, i) => !hero.progress[i]?.done,
                    ) + 1}{" "}
                    of {hero.content.modules.length} &nbsp;·&nbsp;{" "}
                    {
                      hero.content.modules.find(
                        (_, i) => !hero.progress[i]?.done,
                      ).title
                    }
                  </p>
                  <Bar c={hero} />
                  <button className="dark" onClick={() => open(hero)}>
                    Resume course <ArrowRight />
                  </button>
                </div>
              </div>
            )}
            <header className="sub">
              <h2>
                {search
                  ? "Search results"
                  : hero
                    ? "More courses"
                    : "Course library"}
              </h2>
              <label className="search">
                <Search />
                <input
                  type="search"
                  placeholder="Search courses"
                  value={search}
                  onChange={(e) => find(e.target.value)}
                />
              </label>
            </header>
            <div className="cards">
              {list.map((x) => (
                <div className="card" key={x.id}>
                  <button
                    className="mark"
                    aria-label="Save course"
                    aria-pressed={!!x.progress.saved}
                    onClick={() =>
                      change(x, { ...x.progress, saved: !x.progress.saved })
                    }
                  >
                    <Bookmark
                      fill={x.progress.saved ? "currentColor" : "none"}
                    />
                  </button>
                  <button onClick={() => open(x)}>
                    <Cover i={Math.abs(x.id.charCodeAt(0) - 49) % 3} />
                    <div className="info">
                      <h3>{x.content.title}</h3>
                      <small>
                        <BookOpen />
                        {x.content.modules.length} lessons <ChartNoAxesColumn />
                        {x.content.level}
                      </small>
                      <Bar c={x} />
                    </div>
                  </button>
                </div>
              ))}
            </div>
            {!list.length && (
              <p>
                {search
                  ? "No matching courses."
                  : page === "Saved"
                    ? "Bookmark a course to see it here."
                    : page === "Completed"
                      ? "Finish every lesson to see a course here."
                      : "Create a course to add to your library."}
              </p>
            )}
          </>
        )}
      </main>
      {modal && (
        <div className="shade">
          <form onSubmit={submit} role="dialog" aria-label={modal}>
            <header>
              <h2>{modal}</h2>
              <button
                type="button"
                disabled={busy}
                aria-label="Close"
                onClick={() => dialog("")}
              >
                <X />
              </button>
            </header>
            {modal === "Create course" ? (
              <>
                {!session && (
                  <p>
                    Demo mode · Build a custom course from sample lessons. AI
                    generation requires a configured account.
                  </p>
                )}
                <label>
                  {session ? "Topic" : "Course name"}
                  <input
                    name="topic"
                    required
                    minLength="2"
                    maxLength="200"
                    placeholder="What do you want to learn?"
                  />
                </label>
                <label>
                  Study days
                  <input
                    type="number"
                    required
                    name="days"
                    defaultValue="7"
                    min="1"
                    max="90"
                  />
                </label>
                {session ? (
                  <>
                    <label>
                      Level
                      <select name="level">
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                      </select>
                    </label>
                    <label>
                      Lessons
                      <input
                        type="number"
                        name="count"
                        min="3"
                        max="5"
                        defaultValue="3"
                        required
                      />
                    </label>
                    <label>
                      <input type="checkbox" name="videos" defaultChecked />{" "}
                      Include videos
                    </label>
                  </>
                ) : (
                  <div className="choices">
                    {demo
                      .flatMap((d) => d.content.modules)
                      .map((m, i) => (
                        <label key={i}>
                          <input type="checkbox" name={i} />
                          {m.title}
                        </label>
                      ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <input name="email" required type="email" placeholder="Email" />
                <input
                  name="password"
                  required
                  type="password"
                  minLength="6"
                  placeholder="Password"
                />
                <button
                  type="button"
                  onClick={() =>
                    dialog(modal === "Sign in" ? "Sign up" : "Sign in")
                  }
                >
                  {modal === "Sign in" ? "Sign up" : "Sign in"}
                </button>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              {busy
                ? "Working…"
                : modal === "Create course" && session
                  ? "Generate course"
                  : modal}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
