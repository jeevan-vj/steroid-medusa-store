"use server"

import { sdk } from "@lib/config"
import { sortProducts } from "@lib/util/sort-products"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { getAuthHeaders, getCacheOptions } from "./cookies"
import { getRegion, retrieveRegion } from "./regions"
import { withCache } from "@lib/util/cache"

export const listProducts = async ({
  pageParam = 1,
  queryParams,
  countryCode,
  regionId,
}: {
  pageParam?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
  countryCode?: string
  regionId?: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
}> => {
  if (!countryCode && !regionId) {
    throw new Error("Country code or region ID is required")
  }

  const limit = queryParams?.limit || 12
  const _pageParam = Math.max(pageParam, 1)
  const offset = _pageParam === 1 ? 0 : (_pageParam - 1) * limit

  // Create cache key
  const cacheKey = `products:${countryCode || regionId}:${_pageParam}:${JSON.stringify(queryParams)}`

  return withCache(cacheKey, async () => {
    let region: HttpTypes.StoreRegion | undefined | null

    if (countryCode) {
      region = await getRegion(countryCode)
    } else {
      region = await retrieveRegion(regionId!)
    }

    if (!region) {
      return {
        response: { products: [], count: 0 },
        nextPage: null,
      }
    }

    const headers = {
      ...(await getAuthHeaders()),
    }

    const next = {
      ...(await getCacheOptions("products")),
    }

    const result = await sdk.client
      .fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
        `/store/products`,
        {
          method: "GET",
          query: {
            limit,
            offset,
            region_id: region?.id,
            fields:
              "id,title,handle,thumbnail,description,variants.id,variants.calculated_price,variants.inventory_quantity,metadata,tags",
            ...queryParams,
          },
          headers,
          next,
          cache: "force-cache",
        }
      )

    const { products, count } = result
    const nextPage = count > offset + limit ? pageParam + 1 : null

    return {
      response: {
        products,
        count,
      },
      nextPage: nextPage,
      queryParams,
    }
  }, 300000) // 5 minutes cache
}

/**
 * This will fetch 100 products to the Next.js cache and sort them based on the sortBy parameter.
 * It will then return the paginated products based on the page and limit parameters.
 */
export const listProductsWithSort = async ({
  page = 0,
  queryParams,
  sortBy = "created_at",
  countryCode,
  selectedCategories = [],
  selectedCollections = [],
  priceRange = { min: 0, max: 999 },
  inStock = null,
}: {
  page?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
  sortBy?: SortOptions
  countryCode: string
  selectedCategories?: string[]
  selectedCollections?: string[]
  priceRange?: { min: number; max: number }
  inStock?: boolean | null
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
}> => {
  const limit = queryParams?.limit || 12

  // Build filter query parameters
  const filterQueryParams = {
    ...queryParams,
    limit: 100,
  }

  // Add category filters
  if (selectedCategories.length > 0) {
    (filterQueryParams as any).category_id = selectedCategories
  }

  // Add collection filters
  if (selectedCollections.length > 0) {
    (filterQueryParams as any).collection_id = selectedCollections
  }

  const {
    response: { products, count },
  } = await listProducts({
    pageParam: 0,
    queryParams: {
      ...filterQueryParams,
      fields: "id,title,handle,thumbnail,description,variants.id,variants.calculated_price,variants.inventory_quantity,metadata,tags"
    },
    countryCode,
  })

  const sortedProducts = sortProducts(products, sortBy)

  // Apply client-side filtering for price and stock (since Medusa API may not support these)
  let filteredProducts = sortedProducts

  // Filter by price range
  if (priceRange.min > 0 || priceRange.max < 999) {
    filteredProducts = filteredProducts.filter(product => {
      const calculatedPrice = product.variants?.[0]?.calculated_price
      if (!calculatedPrice || typeof calculatedPrice !== 'object' || !('cheapestPrice' in calculatedPrice)) return true
      
      const cheapestPrice = (calculatedPrice as any).cheapestPrice
      if (!cheapestPrice) return true
      
      const price = cheapestPrice / 100 // Convert from cents
      return price >= priceRange.min && price <= priceRange.max
    })
  }

  // Filter by availability
  if (inStock !== null) {
    filteredProducts = filteredProducts.filter(product => {
      const hasStock = product.variants?.some(variant => 
        variant.inventory_quantity && variant.inventory_quantity > 0
      )
      return inStock ? hasStock : !hasStock
    })
  }

  const pageParam = (page - 1) * limit
  const filteredCount = filteredProducts.length

  const nextPage = filteredCount > pageParam + limit ? pageParam + limit : null

  const paginatedProducts = filteredProducts.slice(pageParam, pageParam + limit)

  return {
    response: {
      products: paginatedProducts,
      count: filteredCount,
    },
    nextPage,
    queryParams,
  }
}

