import type { ProjectModel } from "./Project.model";
import ProjectCard from "./ProjectCard/ProjectCard";

interface ProjectCardsProps {
  projects: ProjectModel[] | undefined;
  isUserAttendEvent: boolean;
}

export default function ProjectCards({
  projects,
  isUserAttendEvent,
}: ProjectCardsProps) {
  return (
    <section aria-labelledby="event-projects-heading" className="mt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="event-projects-heading"
            className="text-2xl font-bold tracking-tight text-slate-900"
          >
            Projects at this event
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Explore what people are building and find a team to join.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-600">
          {projects?.length ?? 0}{" "}
          {(projects?.length ?? 0) === 1 ? "project" : "projects"}
        </span>
      </div>
      {!projects?.length && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-slate-600">
          No projects yet. Add a project to get things started.
        </p>
      )}
      <div className="grid w-full items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        {projects?.map((project: ProjectModel) => (
          <ProjectCard
            project={project}
            key={project.id}
            isUserAttendEvent={isUserAttendEvent}
          />
        ))}
      </div>
    </section>
  );
}
