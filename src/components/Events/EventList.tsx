import EventCard from "@/pages/events/EventCard";
import StyledCircleLoader from "@/components/StyledCircleLoader/StyledCircleLoader";
import type { RouterOutputs } from "@/utils/api";

type Props = {
  events: RouterOutputs["events"]["getAll"];
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  onRetry: () => void;
  emptyMessage: string;
};

export default function EventList({ events, isLoading, isError, isFetching, onRetry, emptyMessage }: Props) {
  if (isLoading) {
    return <div role="status" className="py-8">
      <span className="sr-only">Loading events…</span>
      <StyledCircleLoader isLoading={true} />
    </div>;
  }

  return <>
    {isError && <div role="alert" className="my-6 rounded-md bg-red-50 p-4 text-red-800">
      <p>{events.length ? "Could not refresh events. Showing previously loaded results." : "Could not load events. Please try again."}</p>
      <button type="button" onClick={onRetry} disabled={isFetching}
        className="mt-3 rounded-md border border-red-800 px-3 py-2 disabled:opacity-50">
        {isFetching ? "Retrying…" : "Retry"}
      </button>
    </div>}
    {!isError && events.length === 0 && <p role="status" className="py-8 text-center text-gray-600">{emptyMessage}</p>}
    {events.length > 0 && <div className="mx-16 mt-6 grid gap-16 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-12">
      {events.map(event => <EventCard key={event.id} event={event} />)}
    </div>}
  </>;
}
