const fundraiserUrl =
  "https://www.gofundme.com/f/help-support-the-software-developers-collective-calgary";

export default function Fundraiser() {
  return (
    <section
      id="support"
      aria-labelledby="fundraiser-heading"
      className="bg-emerald-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-700">
              Support our Calgary community
            </p>
            <h2
              id="fundraiser-heading"
              className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
            >
              Help us keep building together
            </h2>
            <p className="mt-5 text-lg leading-8 text-gray-600">
              Our monthly meetups bring developers together to share ideas, work
              on projects, and learn from one another. Help the Calgary chapter
              keep that space open.
            </p>
            <a
              href={fundraiserUrl}
              className="mt-7 inline-flex w-full items-center justify-center rounded-lg bg-emerald-700 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 sm:w-auto"
            >
              Support us on GoFundMe{" "}
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </a>
            <p className="mt-3 text-sm text-gray-500">
              Read our story and see the latest progress on GoFundMe.
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-gray-900">
              What your support helps cover
            </h3>
            <ul className="mt-5 space-y-5 text-gray-700">
              <li>
                <span className="block font-semibold text-emerald-900">
                  A place to meet
                </span>
                <span className="mt-1 block leading-7">
                  The first $250 CAD covers our annual Platform Calgary
                  membership for the event space.
                </span>
              </li>
              <li>
                <span className="block font-semibold text-emerald-900">
                  Keeping the community connected
                </span>
                <span className="mt-1 block leading-7">
                  Additional funds help with our Meetup subscription and pizza
                  at events.
                </span>
              </li>
            </ul>
            <p className="mt-6 border-t border-emerald-200 pt-5 text-sm leading-6 text-gray-600">
              Every contribution helps. Sharing the fundraiser is another way to
              support the community.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
