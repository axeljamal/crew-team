import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Board, PageHead, Tag } from "@/components/ui";
import { getProject } from "@/lib/crew-api";
import { shortDate, STAGE_ORDER, stageLabel } from "@/lib/shape";
import type { ProjectMove } from "@/lib/types";

export const metadata: Metadata = { title: "Project" };

const MOVE_WORDS: Record<string, string> = { pause: "Paused", close: "Closed", done: "Marked done", reopen: "Reopened" };

function moveText(m: ProjectMove) {
  if (m.kind !== "stage") return MOVE_WORDS[m.kind] ?? m.kind;
  const back = STAGE_ORDER.indexOf(m.to_stage ?? "") < STAGE_ORDER.indexOf(m.from_stage ?? "");
  return `${back ? "Back to" : "On to"} ${stageLabel(m.to_stage ?? "")}`;
}

export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  await connection();
  const { id } = await params;
  const data = await getProject(id);
  if (!data) notFound();
  const { project, moves, countsByStage, playbacks } = data;

  return (
    <>
      <p className="mb-4">
        <Link href="/projects" className="link">
          <span aria-hidden="true">← </span>All projects
        </Link>
      </p>
      <PageHead kicker={`${stageLabel(project.stage)} · ${project.area}`} title={project.title} lead={project.hill || undefined} />
      <p className="mb-6 flex flex-wrap gap-2">
        <Tag gold={project.status === "active"}>{project.status}</Tag>
        <Tag>{project.kind === "game" ? "Game" : "Community"}</Tag>
        <Tag>{project.participation}</Tag>
      </p>
      {project.challenge ? <p className="mb-8 max-w-[70ch]">{project.challenge}</p> : null}

      <div className="grid gap-6 md:grid-cols-2">
        <Board label="Stage history">
          <h2 className="mb-3 font-display text-2xl font-bold">How it got here</h2>
          {moves.length ? (
            <ol className="m-0 grid gap-3 pl-5">
              {moves.map((m, i) => (
                <li key={i}>
                  <b>{moveText(m)}</b>, {shortDate(m.created_at)}, by {m.name}.
                  <br />
                  <span className="text-pearl-soft">{m.reason}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="m-0">Still in its first stage.</p>
          )}
        </Board>

        <Board label="Added at each stage">
          <h2 className="mb-3 font-display text-2xl font-bold">Added at each stage</h2>
          <p className="mb-3 text-sm text-pearl-soft">Notes, ideas, prototypes and findings. A count of work, not a score.</p>
          <table className="w-full border-collapse text-left">
            <tbody>
              {STAGE_ORDER.map((k) => (
                <tr key={k} className="border-t-2 border-ink first:border-t-0">
                  <th scope="row" className="py-1.5 pr-4 font-semibold">
                    {stageLabel(k)}
                    {k === project.stage ? <span className="ml-2 text-sm font-normal text-pearl-soft">now</span> : null}
                  </th>
                  <td className="py-1.5 tabular-nums">{countsByStage[k] ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Board>
      </div>

      <section className="mt-8" aria-labelledby="playbacks-heading">
        <h2 id="playbacks-heading" className="mb-3 font-display text-2xl font-bold">
          Playbacks
        </h2>
        {playbacks.length ? (
          <ul className="m-0 grid list-none gap-4 p-0">
            {playbacks.map((b, i) => (
              <li key={i}>
                <Board as="article">
                  <p className="mb-2 text-sm text-pearl-soft">
                    {b.name} · {stageLabel(b.stage)} · {shortDate(b.created_at)}
                  </p>
                  {b.learned ? <p className="mb-1"><b>Learned:</b> {b.learned}</p> : null}
                  {b.decided ? <p className="mb-1"><b>Decided:</b> {b.decided}</p> : null}
                  {b.next ? <p className="mb-1"><b>Next:</b> {b.next}</p> : null}
                  {b.role_wanted ? <p className="m-0 mt-2"><Tag gold>Looking for: {b.role_wanted}</Tag></p> : null}
                </Board>
              </li>
            ))}
          </ul>
        ) : (
          <Board>
            <p className="m-0">No playbacks yet.</p>
          </Board>
        )}
      </section>
    </>
  );
}
