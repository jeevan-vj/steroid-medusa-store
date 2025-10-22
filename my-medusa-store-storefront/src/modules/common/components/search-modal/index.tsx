"use client"

import React, { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { HttpTypes } from "@medusajs/types"
import { searchProducts } from "@lib/data/search"
import { getProductPrice } from "@lib/util/get-product-price"
import { useRouter } from "next/navigation"

interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
  region: HttpTypes.StoreRegion
}

type SearchTab = "all" | "products" | "blogs"

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, region }) => {
  const [query, setQuery] = useState("")
  const [activeTab, setActiveTab] = useState<SearchTab>("all")
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<{
    products: HttpTypes.StoreProduct[]
    count: number
  }>({ products: [], count: 0 })
  
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // Search products when query changes
  useEffect(() => {
    if (query.trim().length > 2) {
      searchProductsDebounced(query)
    } else {
      setSearchResults({ products: [], count: 0 })
    }
  }, [query])

  const searchProductsDebounced = (searchQuery: string) => {
    setIsLoading(true)
    console.log('Searching for:', searchQuery, 'Region:', region.id)
    
    searchProducts({
      query: searchQuery,
      limit: 10,
      regionId: region.id,
    })
      .then((result) => {
        console.log('Search result:', result)
        setSearchResults(result)
        setIsLoading(false)
      })
      .catch((error) => {
        console.error("Search error:", error)
        // Show mock results for testing
        setSearchResults({
          products: [],
          count: 0
        })
        setIsLoading(false)
      })
  }

  const handleProductClick = (product: HttpTypes.StoreProduct) => {
    router.push(`/products/${product.handle}`)
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose()
    }
  }

  console.log('SearchModal render:', { isOpen, region: region?.id })

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl mx-4 bg-white rounded-xl shadow-lg max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Search</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close search"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Search Input */}
        <div className="p-6 border-b border-gray-200">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type anything to search..."
              className="w-full px-4 py-3 pl-12 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            {isLoading && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {[
            { id: "all", label: "All" },
            { id: "products", label: "Products" },
            { id: "blogs", label: "Blogs" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SearchTab)}
              className={`px-6 py-3 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {query.length > 2 ? (
            <>
              {activeTab === "all" || activeTab === "products" ? (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      Products ({searchResults.count})
                    </h3>
                    {searchResults.count > 10 && (
                      <button
                        onClick={() => {
                          router.push(`/search?q=${encodeURIComponent(query)}`)
                          onClose()
                        }}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View All Results
                      </button>
                    )}
                  </div>
                  {searchResults.products.length > 0 ? (
                    <div className="space-y-4">
                      {searchResults.products.map((product) => {
                        const { cheapestPrice } = getProductPrice({ product })
                        const price = cheapestPrice?.calculated_price || "N/A"
                        const originalPrice = cheapestPrice?.original_price
                        const discountPercentage = cheapestPrice?.percentage_diff || 0

                        return (
                          <div
                            key={product.id}
                            onClick={() => handleProductClick(product)}
                            className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                          >
                            <div className="flex-shrink-0">
                              <Image
                                src={product.thumbnail || "/images/placeholder.png"}
                                alt={product.title || "Product"}
                                width={60}
                                height={60}
                                className="rounded-lg object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-gray-900 truncate">
                                {product.title}
                              </h4>
                              <p className="text-sm text-gray-600 line-clamp-2">
                                {product.description?.substring(0, 100)}...
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="font-semibold text-gray-900">
                                  {price}
                                </span>
                                {originalPrice && originalPrice !== price && (
                                  <>
                                    <span className="text-sm text-gray-500 line-through">
                                      {originalPrice}
                                    </span>
                                    {discountPercentage > 0 && (
                                      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                        {discountPercentage}% OFF
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                              <div className="flex items-center gap-1 mt-1">
                                {[...Array(5)].map((_, i) => (
                                  <svg
                                    key={i}
                                    className="w-4 h-4 text-gray-300"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                ))}
                                <span className="text-xs text-gray-500 ml-1">(0)</span>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No products found</p>
                    </div>
                  )}
                </div>
              ) : null}

              {activeTab === "blogs" && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Blogs (0)
                  </h3>
                  <div className="text-center py-8">
                    <p className="text-gray-500">No blog posts found</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-gray-500">
                {query.length > 0
                  ? "Type at least 3 characters to search"
                  : "Start typing to search for products"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchModal
