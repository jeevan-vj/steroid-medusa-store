"use client"

import React, { useState } from "react"
import { HttpTypes } from "@medusajs/types"
import SearchModal from "../search-modal"

interface SearchInputProps {
  region: HttpTypes.StoreRegion
}

const SearchInput: React.FC<SearchInputProps> = ({ region }) => {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)

  const handleSearchClick = () => {
    console.log('Search clicked!', { isSearchModalOpen, region })
    setIsSearchModalOpen(true)
  }

  const handleCloseModal = () => {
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

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={handleCloseModal}
        region={region}
      />
    </>
  )
}

export default SearchInput
