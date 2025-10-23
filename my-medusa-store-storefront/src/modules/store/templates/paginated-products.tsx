import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import ProductPreview from "@modules/products/components/product-preview"
import ProductListItem from "@modules/products/components/product-list-item"
import { Pagination } from "@modules/store/components/pagination"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

const PRODUCT_LIMIT = 12

type PaginatedProductsParams = {
  limit: number
  collection_id?: string[]
  category_id?: string[]
  id?: string[]
  order?: string
}

export default async function PaginatedProducts({
  sortBy,
  page,
  collectionId,
  categoryId,
  productsIds,
  countryCode,
  viewMode = "grid",
  selectedCategories = [],
  selectedCollections = [],
  priceRange = { min: 0, max: 999 },
  inStock = null,
}: {
  sortBy?: SortOptions
  page: number
  collectionId?: string
  categoryId?: string
  productsIds?: string[]
  countryCode: string
  viewMode?: "grid" | "list"
  selectedCategories?: string[]
  selectedCollections?: string[]
  priceRange?: { min: number; max: number }
  inStock?: boolean | null
}) {
  const queryParams: PaginatedProductsParams = {
    limit: 12,
  }

  if (collectionId) {
    queryParams["collection_id"] = [collectionId]
  }

  if (categoryId) {
    queryParams["category_id"] = [categoryId]
  }

  if (productsIds) {
    queryParams["id"] = productsIds
  }

  if (sortBy === "created_at") {
    queryParams["order"] = "created_at"
  }

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  let {
    response: { products, count },
  } = await listProductsWithSort({
    page,
    queryParams,
    sortBy,
    countryCode,
  })

  // Apply client-side filtering
  let filteredProducts = products

  // Filter by categories
  if (selectedCategories.length > 0) {
    filteredProducts = filteredProducts.filter(product => 
      product.categories?.some(category => 
        selectedCategories.includes(category.id)
      )
    )
  }

  // Filter by collections
  if (selectedCollections.length > 0) {
    filteredProducts = filteredProducts.filter(product => 
      product.collection_id && selectedCollections.includes(product.collection_id)
    )
  }

  // Filter by price range
  filteredProducts = filteredProducts.filter(product => {
    const { cheapestPrice } = product.variants?.[0]?.calculated_price || {}
    if (!cheapestPrice) return true
    
    const price = cheapestPrice / 100 // Convert from cents
    return price >= priceRange.min && price <= priceRange.max
  })

  // Filter by availability
  if (inStock !== null) {
    filteredProducts = filteredProducts.filter(product => {
      const hasStock = product.variants?.some(variant => 
        variant.inventory_quantity && variant.inventory_quantity > 0
      )
      return inStock ? hasStock : !hasStock
    })
  }

  const totalPages = Math.ceil(filteredProducts.length / PRODUCT_LIMIT)

  return (
    <>
      <ul
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7.5 gap-y-9"
            : "flex flex-col gap-7.5"
        }
        data-testid="products-list"
      >
        {filteredProducts.map((p, index) => {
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
          page={page}
          totalPages={totalPages}
        />
      )}
    </>
  )
}
