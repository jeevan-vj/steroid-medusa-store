import { listCategories } from "@lib/data/categories"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

export default async function Categories() {
  const categories = await listCategories({ limit: 6 })

  if (!categories || categories.length === 0) {
    return null
  }

  return (
    <section className="overflow-hidden pt-17.5">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 pb-15 border-b border-gray-3">
        <div className="mb-10">
          <div>
            <span className="flex items-center gap-2.5 font-medium text-dark mb-1.5">
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clipPath="url(#clip0_834_7356)">
                  <path
                    d="M3.94024 13.4474C2.6523 12.1595 2.00832 11.5155 1.7687 10.68C1.52908 9.84449 1.73387 8.9571 2.14343 7.18231L2.37962 6.15883C2.72419 4.66569 2.89648 3.91912 3.40771 3.40789C3.91894 2.89666 4.66551 2.72437 6.15865 2.3798L7.18213 2.14361C8.95692 1.73405 9.84431 1.52927 10.6798 1.76889C11.5153 2.00851 12.1593 2.65248 13.4472 3.94042L14.9719 5.46512C17.2128 7.70594 18.3332 8.82635 18.3332 10.2186C18.3332 11.6109 17.2128 12.7313 14.9719 14.9721C12.7311 17.2129 11.6107 18.3334 10.2184 18.3334C8.82617 18.3334 7.70576 17.2129 5.46494 14.9721L3.94024 13.4474Z"
                    stroke="#3C50E0"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="7.17245"
                    cy="7.39917"
                    r="1.66667"
                    transform="rotate(-45 7.17245 7.39917)"
                    stroke="#3C50E0"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M9.61837 15.4164L15.4342 9.6004"
                    stroke="#3C50E0"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_834_7356">
                    <rect width="20" height="20" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              Categories
            </span>
            <h2 className="font-semibold text-xl xl:text-heading-5 text-dark">
              Browse by Category
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <LocalizedClientLink
              key={category.id}
              href={`/categories/${category.handle}`}
              className="group flex flex-col items-center"
            >
              <div className="max-w-[130px] w-full bg-gray-2 h-32.5 rounded-full flex items-center justify-center mb-4 transition-colors duration-200 group-hover:bg-blue-light-5">
                {category.thumbnail ? (
                  <Image
                    src={category.thumbnail}
                    alt={category.name}
                    width={82}
                    height={62}
                    className="object-contain"
                  />
                ) : (
                  <svg
                    width="60"
                    height="60"
                    viewBox="0 0 60 60"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-blue"
                  >
                    <path
                      d="M11.8207 40.3421C7.9569 36.4786 6.02496 34.5466 5.30609 32.0401C4.58723 29.5335 5.20161 26.8713 6.43029 21.547L7.1389 18.4765C8.17257 13.9971 8.68941 11.7574 10.2231 10.2237C11.7568 8.69003 13.9965 8.1732 18.4759 7.13953L21.5464 6.43092C26.8707 5.20224 29.5329 4.58786 32.0394 5.30673C34.546 6.02559 36.4779 7.95753 40.3414 11.8213L44.9157 16.3955C51.6384 23.1182 54.9997 26.4795 54.9997 30.6559C54.9997 34.8322 51.6384 38.1936 44.9157 44.9163C38.1929 51.639 34.8316 55.0004 30.6552 55.0004C26.4789 55.0004 23.1175 51.639 16.3948 44.9163L11.8207 40.3421Z"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <circle
                      cx="21.5174"
                      cy="22.1976"
                      r="5"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                  </svg>
                )}
              </div>

              <div className="flex justify-center">
                <h3 className="inline-block font-medium text-center text-dark bg-gradient-to-r from-blue to-blue bg-[length:0px_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 hover:bg-[length:100%_3px] group-hover:bg-[length:100%_1px] group-hover:text-blue">
                  {category.name}
                </h3>
              </div>
            </LocalizedClientLink>
          ))}
        </div>
      </div>
    </section>
  )
}
