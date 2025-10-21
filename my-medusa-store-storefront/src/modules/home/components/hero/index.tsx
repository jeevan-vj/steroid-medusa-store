import LocalizedClientLink from "@modules/common/components/localized-client-link"

const Hero = () => {
  return (
    <section className="overflow-hidden pb-10 lg:pb-12.5 xl:pb-15 pt-45 sm:pt-51.5 lg:pt-45 xl:pt-57.5 bg-meta">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap gap-5">
          <div className="w-full">
            <div className="relative z-1 rounded-[10px] bg-white overflow-hidden p-8 sm:p-12 lg:p-16">
              <div className="text-center">
                <h1 className="font-bold text-dark text-heading-3 sm:text-heading-2 mb-4">
                  Welcome to Your Store
                </h1>
                <p className="text-lg text-body mb-8 max-w-[600px] mx-auto">
                  Discover amazing products at great prices. Shop the latest
                  trends and exclusive deals.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <LocalizedClientLink
                    href="/store"
                    className="inline-flex items-center justify-center gap-2.5 rounded-md bg-blue px-8 py-4 text-base font-semibold text-white shadow-1 transition duration-300 ease-in-out hover:bg-blue-dark"
                  >
                    Shop Now
                  </LocalizedClientLink>
                  <LocalizedClientLink
                    href="/collections"
                    className="inline-flex items-center justify-center gap-2.5 rounded-md border-2 border-blue px-8 py-4 text-base font-semibold text-blue transition duration-300 ease-in-out hover:bg-blue hover:text-white"
                  >
                    Browse Collections
                  </LocalizedClientLink>
                </div>
              </div>

              <div className="absolute -top-10 -left-10 -z-1 opacity-10">
                <svg
                  width="200"
                  height="200"
                  viewBox="0 0 200 200"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="100" cy="100" r="100" fill="#3C50E0" />
                </svg>
              </div>
              <div className="absolute -bottom-10 -right-10 -z-1 opacity-10">
                <svg
                  width="200"
                  height="200"
                  viewBox="0 0 200 200"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="100" cy="100" r="100" fill="#3C50E0" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Hero features */}
        <div className="mt-12.5 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 p-6 bg-white rounded-lg shadow-1">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-light-5">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                  stroke="#3C50E0"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 6V12L16 14"
                  stroke="#3C50E0"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-dark mb-1">Fast Delivery</h3>
              <p className="text-sm text-body">Quick shipping worldwide</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-6 bg-white rounded-lg shadow-1">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-light-6">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                  stroke="#22AD5C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 12L11 14L15 10"
                  stroke="#22AD5C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-dark mb-1">Secure Payment</h3>
              <p className="text-sm text-body">100% secure transactions</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-6 bg-white rounded-lg shadow-1">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-yellow-light-2">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                  stroke="#FBBF24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z"
                  stroke="#FBBF24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-dark mb-1">24/7 Support</h3>
              <p className="text-sm text-body">Always here to help</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
