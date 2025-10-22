"use client"

import React from "react"
import { useSearch } from "@lib/context/search-context"

const SearchInputGlobal: React.FC = () => {
  console.log('SearchInputGlobal rendering')
  
  const { openSearchModal } = useSearch()

  const handleSearchClick = () => {
    console.log('Global search clicked!', { openSearchModal })
    try {
      openSearchModal()
    } catch (error) {
      console.error('Error opening search modal:', error)
    }
  }

  return (
    <div className="max-w-[600px] w-full">
      <div className="relative flex items-center bg-white rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 focus-within:shadow-xl focus-within:border-blue-300">
        {/* Category Selector */}
        <div className="relative flex-shrink-0">
          <select 
            className="appearance-none bg-transparent py-4 pl-6 pr-10 text-sm font-medium text-gray-700 cursor-pointer focus:outline-none hover:text-blue-600 transition-colors"
            aria-label="Select category"
          >
            <option value="0">All Categories</option>
            <option value="1">Electronics</option>
            <option value="2">Clothing</option>
            <option value="3">Home & Garden</option>
            <option value="4">Sports</option>
            <option value="5">Books</option>
            <option value="6">Beauty</option>
            <option value="7">Toys</option>
          </select>
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-500"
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
          {/* Divider */}
          <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-px h-8 bg-gray-300"></div>
        </div>

        {/* Search Input */}
        <div className="relative flex-1">
          <input
            type="search"
            placeholder="Search for products, brands, and more..."
            onClick={handleSearchClick}
            readOnly
            className="w-full py-4 pl-6 pr-16 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none cursor-pointer"
          />
          <button
            onClick={handleSearchClick}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label="Search"
          >
            <svg
              className="w-5 h-5"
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
  )
}

export default SearchInputGlobal
