"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getAuthHeaders, getCacheOptions } from "./cookies"

export interface SearchResult {
  products: HttpTypes.StoreProduct[]
  count: number
  query: string
}

export const searchProducts = async ({
  query,
  limit = 12,
  offset = 0,
  regionId,
}: {
  query: string
  limit?: number
  offset?: number
  regionId?: string
}): Promise<SearchResult> => {
  if (!query.trim()) {
    return { products: [], count: 0, query: "" }
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("search")),
  }

  try {
    const response = await sdk.client.fetch<SearchResult>(
      `/store/search`,
      {
        method: "GET",
        query: {
          q: query,
          limit,
          offset,
          region_id: regionId,
        },
        headers,
        next,
        cache: "no-store", // Don't cache search results
      }
    )

    return response
  } catch (error) {
    console.error("Search failed:", error)
    return { products: [], count: 0, query }
  }
}

