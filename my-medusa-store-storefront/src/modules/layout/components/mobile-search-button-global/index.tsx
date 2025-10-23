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
      className="p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      aria-label="Search"
    >
      <svg
        className="w-6 h-6 text-gray-700"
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
