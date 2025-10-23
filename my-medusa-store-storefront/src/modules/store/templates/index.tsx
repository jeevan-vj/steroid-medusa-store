import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import Breadcrumb from "@modules/common/components/breadcrumb"
import StoreClient from "./store-client"
import TopBar from "@modules/store/components/top-bar"
import PaginatedProducts from "./paginated-products"

const StoreTemplate = ({
  sortBy,
  page,
  countryCode,
  categories,
  collections,
  searchParams,
}: {
  sortBy?: SortOptions
  page?: string
  countryCode: string
  categories: any[]
  collections: any[]
  searchParams?: { [key: string]: string | string[] | undefined }
}) => {
  const pageNumber = page ? parseInt(page) : 1
  const viewMode = (searchParams?.view as "grid" | "list") || "grid"

  return (
    <>
      <Breadcrumb
        title="Explore All Products"
        pages={["shop", "/", "shop with sidebar"]}
      />
      <section className="overflow-hidden relative pb-20 pt-5 lg:pt-20 xl:pt-28 bg-[#f3f4f6]">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex gap-7.5">
            {/* Sidebar */}
            <StoreClient
              sortBy={sortBy}
              page={pageNumber}
              countryCode={countryCode}
              categories={categories}
              collections={collections}
            />
            
            {/* Main Content Area */}
            <div className="xl:max-w-[870px] w-full">
              {/* Top Bar with Sort and View Toggle */}
              <TopBar sortBy={sortBy} />
              
              {/* Products Grid/List Content */}
              <Suspense fallback={<SkeletonProductGrid />}>
                <PaginatedProducts
                  sortBy={sortBy}
                  page={pageNumber}
                  countryCode={countryCode}
                  viewMode={viewMode}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default StoreTemplate
