import Link from "next/link"

type BreadcrumbProps = {
  title: string
  pages: string[]
}

const Breadcrumb = ({ title, pages }: BreadcrumbProps) => {
  return (
    <div className="bg-gray-1 py-4">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-dark">{title}</h1>
          <nav className="flex items-center gap-2 text-sm">
            {pages.map((page, index) => (
              <div key={index} className="flex items-center gap-2">
                {index > 0 && <span className="text-gray-4">/</span>}
                {page === "/" ? (
                  <Link href="/" className="text-gray-4 hover:text-blue">
                    Home
                  </Link>
                ) : page === "shop" ? (
                  <Link href="/store" className="text-gray-4 hover:text-blue">
                    Shop
                  </Link>
                ) : (
                  <span className="text-dark">{page}</span>
                )}
              </div>
            ))}
          </nav>
        </div>
      </div>
    </div>
  )
}

export default Breadcrumb
