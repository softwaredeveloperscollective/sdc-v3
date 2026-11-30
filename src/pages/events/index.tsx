/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import NewEventModal from "@/components/NewEventModal/NewEventModal";
import StyledCircleLoader from "@/components/StyledCircleLoader/StyledCircleLoader";
import { useIsUserEditor } from "@/hooks/useIsUserEditor";
import useUserSession from "@/hooks/useUserSession";
import { api } from "@/utils/api";
import React, { useState } from "react";
import {
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  ChakraProvider,
} from "@chakra-ui/react";
import EventList from "@/components/Events/EventList";
import { useRouter } from "next/router";

const POLL_INTERVAL =
  Number(process.env.NEXT_PUBLIC_EVENTS_POLL_INTERVAL_MS) || 10_000;

export default function EventsPage() {
  const [isOpen, setIsOpen] = useState(false);
  // const { isError, data, isLoading, error } = api.events.getAll.useQuery();

  const user = useUserSession();
  const userIsEditor = useIsUserEditor();

  const router = useRouter();
  const { isReady, query } = router;

  const chapterId =
    isReady && typeof query?.chapterId === "string"
      ? query.chapterId
      : undefined;

  // Note: chapterId! is safe here because `enabled` condition ensures chapterId is defined when the query runs.
  const eventsByChapterQuery = api.events.getAllByChapter.useQuery(
    { chapterId: chapterId },
    { enabled: isReady && !!chapterId, refetchInterval: POLL_INTERVAL }
  );

  // Fetch all events if chapterId is NOT present
  const allEventsQuery = api.events.getAll.useQuery(undefined, {
    enabled: isReady && !chapterId,
    refetchInterval: POLL_INTERVAL,
  });

  if (!isReady) {
    return <StyledCircleLoader isLoading={true} />;
  }

  const currentQuery = chapterId ? eventsByChapterQuery : allEventsQuery;
  const { data: events = [], isLoading, isError, isFetching } = currentQuery;

  const now = new Date();
  now.setHours(now.getHours() - 24);

  const upcoming = events
    .filter((event) => new Date(event.date) > now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const past = events
    .filter((event) => new Date(event.date) <= now)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <ChakraProvider>
      <div className="bg-white px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
        <NewEventModal isOpen={isOpen} setIsOpen={setIsOpen} />
        {userIsEditor && user && (
          <div className="flex flex-row items-center justify-end">
            <button
              type="button"
              className="inline-flex items-center rounded-md border border-transparent bg-gray-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              onClick={() => setIsOpen(true)}
            >
              New Event
            </button>
          </div>
        )}
        <Tabs>
          <TabList>
            <Tab>Upcoming</Tab>
            <Tab>Past</Tab>
          </TabList>

          <TabPanels>
            <TabPanel>
              <EventList
                events={upcoming}
                isLoading={isLoading}
                isError={isError}
                isFetching={isFetching}
                onRetry={() => { void currentQuery.refetch(); }}
                emptyMessage={chapterId ? "No upcoming events for this chapter." : "No upcoming events yet."}
              />
            </TabPanel>
            <TabPanel>
              <EventList
                events={past}
                isLoading={isLoading}
                isError={isError}
                isFetching={isFetching}
                onRetry={() => { void currentQuery.refetch(); }}
                emptyMessage={chapterId ? "No past events for this chapter." : "No past events yet."}
              />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </div>
    </ChakraProvider>
  );
}

export { getChapterNavigationProps as getStaticProps } from "@/server/chapterNavigationProps";
