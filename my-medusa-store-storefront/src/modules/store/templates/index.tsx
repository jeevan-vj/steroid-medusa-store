"use client"

import { useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import Breadcrumb from "@modules/common/components/breadcrumb"
import StoreClient from "./store-client"
import TopBar from "@modules/store/components/top-bar"
import ProductPreview from "@modules/products/components/product-preview"
import ProductListItem from "@modules/products/components/product-list-item"
import { Pagination } from "@modules/store/components/pagination"

const StoreTemplate = ({
  sortBy,
  page,
  countryCode,
  categories,
  collections,
  searchParams,
  selectedCategories = [],
  selectedCollections = [],
  priceRange = { min: 0, max: 999 },
  inStock = null,
  products,
  region,
  totalPages,
  currentPage,
}: {
  sortBy?: SortOptions
  page?: string
  countryCode: string
  categories: any[]
  collections: any[]
  searchParams?: { [key: string]: string | string[] | undefined }
  selectedCategories?: string[]
  selectedCollections?: string[]
  priceRange?: { min: number; max: number }
  inStock?: boolean | null
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion | null
  totalPages: number
  currentPage: number
}) => {
  const router = useRouter()
  const urlSearchParams = useSearchParams()
  const pageNumber = page ? parseInt(page) : 1
  const viewMode = (searchParams?.view as "grid" | "list") || "grid"

  // Update URL with filter changes
  const updateURL = useCallback((newFilters: {
    categories?: string[]
    collections?: string[]
    priceRange?: { min: number; max: number }
    inStock?: boolean | null
  }) => {
    const params = new URLSearchParams(urlSearchParams.toString())

    if (newFilters.categories !== undefined) {
      if (newFilters.categories.length > 0) {
        params.set('categories', newFilters.categories.join(','))
      } else {
        params.delete('categories')
      }
    }

    if (newFilters.collections !== undefined) {
      if (newFilters.collections.length > 0) {
        params.set('collections', newFilters.collections.join(','))
      } else {
        params.delete('collections')
      }
    }

    if (newFilters.priceRange !== undefined) {
      if (newFilters.priceRange.min > 0) {
        params.set('minPrice', newFilters.priceRange.min.toString())
      } else {
        params.delete('minPrice')
      }
      if (newFilters.priceRange.max < 999) {
        params.set('maxPrice', newFilters.priceRange.max.toString())
      } else {
        params.delete('maxPrice')
      }
    }

    if (newFilters.inStock !== undefined) {
      if (newFilters.inStock !== null) {
        params.set('inStock', newFilters.inStock.toString())
      } else {
        params.delete('inStock')
      }
    }

    // Reset page to 1 when filters change
    params.set('page', '1')

    router.push(`?${params.toString()}`)
  }, [router, urlSearchParams])

  // Filter handlers
  const handleCategoryChange = useCallback((categoryId: string) => {
    const newCategories = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId]

    updateURL({ categories: newCategories })
  }, [selectedCategories, updateURL])

  const handleCollectionChange = useCallback((collectionId: string) => {
    const newCollections = selectedCollections.includes(collectionId)
      ? selectedCollections.filter(id => id !== collectionId)
      : [...selectedCollections, collectionId]

    updateURL({ collections: newCollections })
  }, [selectedCollections, updateURL])

  const handlePriceChange = useCallback((range: { min: number; max: number }) => {
    updateURL({ priceRange: range })
  }, [updateURL])

  const handleAvailabilityChange = useCallback((stock: boolean | null) => {
    updateURL({ inStock: stock })
  }, [updateURL])

  const clearAllFilters = useCallback(() => {
    updateURL({
      categories: [],
      collections: [],
      priceRange: { min: 0, max: 999 },
      inStock: null
    })
  }, [updateURL])

  return (
    <>
      <Breadcrumb
        title="Explore All Products"
        pages={["shop", "/", "shop with sidebar"]}
      />
      <section className="overflow-hidden relative pb-20 pt-32 lg:pt-32 xl:pt-32 bg-[#f3f4f6]">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex gap-7.5">
            {/* Sidebar */}
            <StoreClient
              sortBy={sortBy}
              page={pageNumber}
              countryCode={countryCode}
              categories={categories}
              collections={collections}
              selectedCategories={selectedCategories}
              selectedCollections={selectedCollections}
              priceRange={priceRange}
              inStock={inStock}
              onCategoryChange={handleCategoryChange}
              onCollectionChange={handleCollectionChange}
              onPriceChange={handlePriceChange}
              onAvailabilityChange={handleAvailabilityChange}
              onClearAllFilters={clearAllFilters}
            />

            {/* Main Content Area */}
            <div className="xl:max-w-[870px] w-full">
              {/* Top Bar with Sort and View Toggle */}
              <TopBar sortBy={sortBy} />

              {/* Products Grid/List Content */}
              {region && (
                <>
                  <ul
                    className={
                      viewMode === "grid"
                        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7.5 gap-y-9"
                        : "flex flex-col gap-7.5"
                    }
                    data-testid="products-list"
                  >
                    {products.map((p, index) => {
                      return (
                        <li key={p.id}>
                          {viewMode === "grid" ? (
                            <ProductPreview product={p} region={region} index={index} />
                          ) : (
                            <ProductListItem product={p} region={region} index={index} />
                          )}
                        </li>
                      )
                    })}
                  </ul>
                  {totalPages > 1 && (
                    <Pagination
                      data-testid="product-pagination"
                      page={currentPage}
                      totalPages={totalPages}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default StoreTemplate
