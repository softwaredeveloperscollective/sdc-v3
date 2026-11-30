// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import useUserSession from "@/hooks/useUserSession";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { api } from "@/utils/api";
import { useRouter } from "next/router";
import StyledCircleLoader from "../StyledCircleLoader/StyledCircleLoader";
import SelectProjectModal from "../SelectProjecModal/SelectProjectModal";
import NewProjectModal from "@/components/NewProjectModal/NewProjectModal";
import QRCodeButton from "./QRCodeButton";
import type {
  ImportedProject,
  ImportedProjectTech,
} from "@/types/ProjectsType";
import NewEventModal from "@/components/NewEventModal/NewEventModal";
import { formatDateForDisplayLong } from "@/helpers/dateFormatters";

interface EventDetailHeader {
  eventId?: string;
  date?: Date;
  name?: string;
  description?: string;
  location?: string;
  startTime?: string;
  isUserAttendEvent?: boolean;
}

export default function EventDetailHeader({
  eventId,
  date,
  name,
  description,
  location,
  startTime,
  isUserAttendEvent,
}: EventDetailHeader) {
  const [isNew, setIsNew] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [importedProject, setImportedProject] =
    useState<ImportedProject | null>(null);
  const [isEditEventOpen, setIsEditEventOpen] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const user = useUserSession();
  const utils = api.useContext();
  const router = useRouter();

  const { data: eventData } = api.events.findUnique.useQuery(
    { id: eventId || "" },
    { enabled: !!eventId }
  );

  const handleAttendEvent = async () => {
    setLoading(true);
    await attendEvent({
      eventId: eventId || "",
    });
    setLoading(false);
  };

  const { mutateAsync: attendEvent } = api.events.attendEvent.useMutation({
    onSuccess: async () => {
      await utils.events.findUnique.invalidate({
        id: eventId,
      });
    },
  });

  const { mutateAsync: leaveEvent } = api.events.leaveEvent.useMutation({
    onSuccess: async () => {
      await utils.events.findUnique.invalidate({
        id: eventId,
      });
    },
  });

  const handleLeaveEvent = async () => {
    await leaveEvent({
      eventId: eventId || "",
    });
  };

  return loading ? (
    <StyledCircleLoader />
  ) : (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <SelectProjectModal
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        setIsNew={setIsNew}
        setImportedProject={setImportedProject}
      />
      <NewProjectModal
        isOpen={isNew}
        setIsOpen={setIsNew}
        initialData={
          importedProject
            ? {
                title: importedProject.name,
                description: importedProject.description,
                techs: importedProject.techs.map((t: ImportedProjectTech) => ({
                  id: t.id,
                  masterTechId: t.tech.id,
                  tech: {
                    id: t.tech.id,
                    label: t.tech.label,
                    imgUrl: t.tech.imgUrl,
                  },
                })),
              }
            : undefined
        }
      />
      <NewEventModal
        isOpen={isEditEventOpen}
        setIsOpen={setIsEditEventOpen}
        eventData={
          eventData
            ? {
                id: eventData.id,
                name: eventData.name,
                date: eventData.date,
                location: eventData.location,
                description: eventData.description,
                startTime: eventData.startTime,
                chapterId: eventData.chapterId,
              }
            : undefined
        }
        mode="edit"
      />
      <div className="flex flex-col gap-8 bg-slate-900 px-6 py-8 text-white sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-indigo-200">
              Software Developers Collective · Event
            </p>
            <h1 className="max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {name}
            </h1>
          </div>

          <div className={!user ? undefined : "hidden"}>
            {!user && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  onClick={() => void signIn()}
                >
                  Attend Event
                </button>
              </div>
            )}
          </div>
          <div className={user ? undefined : "hidden"}>
            {user && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className={`inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 ${
                    !isUserAttendEvent ? "bg-green-600" : "bg-red-400"
                  }`}
                  onClick={() => {
                    (async () => {
                      if (isUserAttendEvent) {
                        await handleLeaveEvent();
                      } else {
                        await handleAttendEvent();
                      }
                    })().catch((error) => {
                      console.error("Error handling click event:", error);
                    });
                    return;
                  }}
                >
                  {isUserAttendEvent ? "Leave Event" : "Attend Event"}
                </button>
                <button
                  type="button"
                  className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  onClick={() => setIsOpen(true)}
                >
                  Add Project
                </button>
                {user?.role === "ADMIN" && (
                  <>
                    <button
                      type="button"
                      className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                      onClick={() => setIsEditEventOpen(true)}
                    >
                      Edit Event
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                      onClick={() =>
                        void router.push(`${eventId ?? ""}/user-management`)
                      }
                    >
                      Manage Users
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <aside
          aria-label="Share this event"
          className="shrink-0 self-start text-center md:self-center"
        >
          <QRCodeButton link={window.location.href} />
          <p className="mt-3 text-sm font-semibold text-white">
            Scan to join us
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Click the code to enlarge
          </p>
        </aside>
      </div>
      <div className="px-6 py-7 sm:px-8">
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Date
            </dt>
            <dd className="mt-2 text-base font-medium leading-7 text-slate-900">
              {formatDateForDisplayLong(date)}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Start Time
            </dt>
            <dd className="mt-2 text-base font-medium leading-7 text-slate-900">
              {startTime}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Location
            </dt>
            <dd className="mt-2 text-base font-medium leading-7 text-slate-900">
              {location}
            </dd>
          </div>

          <div className="border-t border-slate-100 pt-6 sm:col-span-2 lg:col-span-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              About this event
            </dt>
            <dd className="mt-3 max-w-4xl whitespace-pre-line text-base leading-8 text-slate-600">
              {description}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
