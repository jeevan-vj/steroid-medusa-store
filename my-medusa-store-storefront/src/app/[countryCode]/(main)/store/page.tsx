import { Metadata } from "next"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import StoreTemplate from "@modules/store/templates"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"

export const metadata: Metadata = {
  title: "Store",
  description: "Explore all of our products.",
}

const PRODUCT_LIMIT = 12

type Params = {
  searchParams: Promise<{
    sortBy?: SortOptions
    page?: string
    view?: string
    categories?: string
    collections?: string
    minPrice?: string
    maxPrice?: string
    inStock?: string
  }>
  params: Promise<{
    countryCode: string
  }>
}

export default async function StorePage(props: Params) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const {
    sortBy,
    page,
    categories,
    collections,
    minPrice,
    maxPrice,
    inStock
  } = searchParams

  // Parse filter parameters
  const selectedCategories = categories ? categories.split(',') : []
  const selectedCollections = collections ? collections.split(',') : []
  const priceRange = {
    min: minPrice ? parseInt(minPrice) : 0,
    max: maxPrice ? parseInt(maxPrice) : 999
  }
  const stockFilter = inStock === 'true' ? true : inStock === 'false' ? false : null
  const pageNumber = page ? parseInt(page) : 1

  // Fetch categories, collections, and region for filters
  const [categoriesData, collectionsData, region] = await Promise.all([
    listCategories(),
    listCollections(),
    getRegion(params.countryCode)
  ])

  // Fetch products with filters
  const {
    response: { products, count },
  } = await listProductsWithSort({
    page: pageNumber,
    queryParams: { limit: PRODUCT_LIMIT },
    sortBy,
    countryCode: params.countryCode,
    selectedCategories,
    selectedCollections,
    priceRange,
    inStock: stockFilter,
  })

  const totalPages = Math.ceil(count / PRODUCT_LIMIT)

  return (
    <StoreTemplate
      sortBy={sortBy}
      page={page}
      countryCode={params.countryCode}
      categories={categoriesData}
      collections={collectionsData.collections}
      searchParams={searchParams}
      selectedCategories={selectedCategories}
      selectedCollections={selectedCollections}
      priceRange={priceRange}
      inStock={stockFilter}
      products={products}
      region={region || null}
      totalPages={totalPages}
      currentPage={pageNumber}
    />
  )
}
