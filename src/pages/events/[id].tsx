/* eslint-disable @typescript-eslint/consistent-type-imports */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-non-null-assertion */

import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { api } from "@/utils/api";
import EventDetailHeader from "@/components/EventDetailHeader/EventDetailHeader";
import ProjectCards from "@/components/ProjectCards/ProjectCards";
import StyledCircleLoader from "@/components/StyledCircleLoader/StyledCircleLoader";
import { ProjectModel } from "@/components/ProjectCards/Project.model";

type Member = {
  name: string | null;
  id: string;
  isCurrentUserMember?: boolean;
};

type EventWithProjects = {
  projects: ProjectModel[];
  id: string;
  name: string;
  date: Date;
  location: string;
  description: string;
  startTime: string;
  image: string | null;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
  members: Member[];
};

function isEventWithProjects(eventData: any): eventData is EventWithProjects {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  if (!eventData) return false; // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  return !!eventData && Array.isArray(eventData.projects); // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
}

type EventWithMembers = {
  members: Member[];
  projects: ProjectModel[]; // Consider defining a more specific type
  id?: string;
  name?: string;
  date?: Date;
  location?: string;
  description?: string;
  startTime?: string;
  updatedAt?: Date;
};

export default function EventDetailPage() {
  const router = useRouter();
  const event = api.events.findUnique.useQuery(
    { id: router.query.id as string },
    { enabled: !!router.query.id }
  );

  if (event.isError) return <div>{JSON.stringify(event.error)}</div>;
  if (event.isLoading)
    return <StyledCircleLoader isLoading={event.isLoading} />;

  const isUserAttendEvent =
    event.data != null &&
    "members" in event.data &&
    Array.isArray(event.data.members)
      ? event.data.members.some((member: Member) => member.isCurrentUserMember)
      : false;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/events"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <span aria-hidden="true">←</span> All events
        </Link>
        <EventDetailHeader
          eventId={router.query.id as string}
          date={event.data?.date}
          name={event.data?.name}
          description={event.data?.description}
          location={event.data?.location}
          startTime={event.data?.startTime}
          isUserAttendEvent={isUserAttendEvent}
        />
        <ProjectCards
          projects={isEventWithProjects(event.data) ? event.data.projects : []}
          isUserAttendEvent={isUserAttendEvent}
        />
      </div>
    </main>
  );
}

export { getChapterNavigationProps as getStaticProps } from "@/server/chapterNavigationProps";
export { getChapterNavigationPaths as getStaticPaths } from "@/server/chapterNavigationProps";
