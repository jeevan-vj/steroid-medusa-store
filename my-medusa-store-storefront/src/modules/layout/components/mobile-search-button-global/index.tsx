"use client"

import React from "react"
import { useSearch } from "@lib/context/search-context"

const MobileSearchButtonGlobal: React.FC = () => {
  const { openSearchModal } = useSearch()

  const handleSearchClick = () => {
    console.log('Mobile search clicked!', { openSearchModal })
    try {
      openSearchModal()
    } catch (error) {
      console.error('Error opening mobile search modal:', error)
    }
  }

  return (
    <button 
      onClick={handleSearchClick}
      className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg hover:shadow-xl"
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
  )
}

export default MobileSearchButtonGlobal
