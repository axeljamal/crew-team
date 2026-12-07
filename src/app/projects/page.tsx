import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Board, PageHead, Tag } from "@/components/ui";
import { getProjects } from "@/lib/crew-api";
import { shortDate, stageLabel } from "@/lib/shape";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await connection();
  const { projects, dueForDeletion } = await getProjects();

  return (
    <>
      <PageHead
        kicker="Projects"
        title="Brighton and Hove projects"
        lead="Each project moves through six stages with the people it is for. Look for the tags: a project gone quiet, one with no lead, or one that has not told the crew what it learned. Six open projects are built on published Brighton and Hove figures; the first maker to join each one leads it."
      />

      {dueForDeletion.length ? (
        <Board className="mb-8 !bg-gold-soft" label="Due for deletion">
          <h2 className="mb-2 font-display text-2xl font-bold">Due for deletion</h2>
          <p className="mb-3">These participant records are past the date the project said it would keep them. The project lead deletes them from the project page.</p>
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="py-1 pr-4">Project</th>
                <th scope="col" className="py-1 pr-4">Code</th>
                <th scope="col" className="py-1">Keep until</th>
              </tr>
            </thead>
            <tbody>
              {dueForDeletion.map((d) => (
                <tr key={`${d.projectId}-${d.code}`} className="border-t-2 border-ink">
                  <td className="py-1.5 pr-4">{d.title}</td>
                  <td className="py-1.5 pr-4">{d.code}</td>
                  <td className="py-1.5">{d.retainUntil}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Board>
      ) : null}

      {projects.length ? (
        <Board label="All projects" className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <caption className="sr-only">Every project, most active first</caption>
            <thead>
              <tr className="text-[13px] uppercase tracking-[0.08em] text-pearl-soft">
                <th scope="col" className="py-2 pr-4">Project</th>
                <th scope="col" className="py-2 pr-4">Stage</th>
                <th scope="col" className="py-2 pr-4">Team</th>
                <th scope="col" className="py-2 pr-4">Last activity</th>
                <th scope="col" className="py-2">Needs a look</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-t-2 border-ink align-top">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    <Link href={`/projects/${p.id}`} className="link font-semibold">
                      {p.title}
                    </Link>
                    <span className="block text-sm text-pearl-soft">
                      {p.area} · {p.kind === "game" ? "Game" : "Community"} · {p.participation}
                    </span>
                    {p.suggestion ? (
                      <span className="block text-sm">
                        Suggested project ·{" "}
                        <a href={p.suggestion.source.url} className="link" target="_blank" rel="noopener">
                          {p.suggestion.source.label}
                        </a>
                      </span>
                    ) : null}
                  </th>
                  <td className="py-3 pr-4">
                    {stageLabel(p.stage)}
                    {p.status !== "active" ? <span className="block text-sm text-pearl-soft">{p.status}</span> : null}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    {p.members}
                    <span className="block text-sm text-pearl-soft">{p.activeMembers14d} active in 14 days</span>
                  </td>
                  <td className="py-3 pr-4">{shortDate(p.lastActivity)}</td>
                  <td className="py-3">
                    <span className="flex flex-wrap gap-1.5">
                      {p.stalled ? <Tag gold>Stalled 14+ days</Tag> : null}
                      {p.playbackDue ? <Tag>No playback 14+ days</Tag> : null}
                      {p.leadMissing ? <Tag gold>Lead needed</Tag> : null}
                    </span>
                    {p.stillToAdd.length ? (
                      <div className="mt-2 text-sm">
                        <b>Still to add:</b>
                        <ul className="m-0 mt-1 list-disc pl-5">
                          {p.stillToAdd.map((n) => (
                            <li key={n}>{n}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Board>
      ) : (
        <Board>
          <p className="m-0">No projects yet. Makers start them from the Projects page in The Crew.</p>
        </Board>
      )}
    </>
  );
}
