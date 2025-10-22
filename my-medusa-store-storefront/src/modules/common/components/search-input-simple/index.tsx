"use client"

import React, { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { HttpTypes } from "@medusajs/types"

interface SearchInputSimpleProps {
  region: HttpTypes.StoreRegion
}

const SearchInputSimple: React.FC<SearchInputSimpleProps> = ({ region }) => {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSearchClick = () => {
    console.log('Search clicked!', { isSearchModalOpen, region })
    setIsSearchModalOpen(true)
  }

  const handleCloseModal = () => {
    console.log('Closing modal')
    setIsSearchModalOpen(false)
  }

  return (
    <>
      <div className="max-w-[475px] w-full">
        <div className="flex items-center">
          {/* Category Selector */}
          <div className="relative">
            <select 
              className="bg-gray-100 rounded-l-lg border border-gray-300 border-r-0 py-2.5 pl-3.5 pr-8 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select category"
            >
              <option value="0">All Categories</option>
              <option value="1">Desktop</option>
              <option value="2">Laptop</option>
              <option value="3">Monitor</option>
              <option value="4">Phone</option>
              <option value="5">Watch</option>
              <option value="6">Mouse</option>
              <option value="7">Tablet</option>
            </select>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg
                className="w-3 h-3 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative flex-1">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 inline-block w-px h-5.5 bg-gray-400"></span>
            <input
              type="search"
              placeholder="I am shopping for..."
              onClick={handleSearchClick}
              readOnly
              className="w-full rounded-r-lg bg-gray-100 border border-gray-300 border-l-0 py-2.5 pl-4 pr-10 outline-none cursor-pointer hover:bg-gray-50 transition-colors"
            />
            <button
              onClick={handleSearchClick}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:text-blue-600 transition-colors"
              aria-label="Search"
            >
              <svg
                className="w-4 h-4"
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
            </button>
          </div>
        </div>
      </div>

      {/* Simple Modal for Testing */}
      {mounted && isSearchModalOpen && createPortal(
        <div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50"
          style={{ zIndex: 999999 }}
          onClick={handleCloseModal}
        >
          <div
            className="w-full max-w-2xl mx-4 bg-white rounded-xl shadow-lg max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Search</h2>
              <button
                onClick={handleCloseModal}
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
                  Search functionality is working! Region: {region?.id}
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
    </>
  )
}

export default SearchInputSimple
