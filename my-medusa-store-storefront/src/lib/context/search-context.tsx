"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { HttpTypes } from "@medusajs/types"

interface SearchContextType {
  isSearchModalOpen: boolean
  openSearchModal: () => void
  closeSearchModal: () => void
  region: HttpTypes.StoreRegion | null
  setRegion: (region: HttpTypes.StoreRegion | null) => void
}

const SearchContext = createContext<SearchContextType | undefined>(undefined)

export const useSearch = () => {
  const context = useContext(SearchContext)
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider')
  }
  return context
}

interface SearchProviderProps {
  children: React.ReactNode
}

export const SearchProvider: React.FC<SearchProviderProps> = ({ children }) => {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const [region, setRegion] = useState<HttpTypes.StoreRegion | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    console.log('SearchProvider mounted')
    setMounted(true)
  }, [])

  const openSearchModal = () => {
    console.log('Opening search modal globally', { isSearchModalOpen, mounted })
    setIsSearchModalOpen(true)
  }

  const closeSearchModal = () => {
    console.log('Closing search modal globally')
    setIsSearchModalOpen(false)
  }

  const value = {
    isSearchModalOpen,
    openSearchModal,
    closeSearchModal,
    region,
    setRegion,
  }

  return (
    <SearchContext.Provider value={value}>
      {children}
      {/* Global Search Modal */}
      {mounted && isSearchModalOpen && createPortal(
        <div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50"
          style={{ zIndex: 999999 }}
          onClick={closeSearchModal}
        >
          <div
            className="w-full max-w-2xl mx-4 bg-white rounded-xl shadow-lg max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Search</h2>
              <button
                onClick={closeSearchModal}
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
                  type="text"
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
              </div>
            </div>

            {/* Results */}
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Search Results
              </h3>
              <div className="text-center py-8">
                <p className="text-gray-500">
                  Global search functionality is working! Region: {region?.id || 'No region set'}
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  The search API will be connected once the backend is running.
                </p>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </SearchContext.Provider>
  )
}
