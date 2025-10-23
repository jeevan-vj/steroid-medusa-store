"use client"

import React, { useState } from "react"
import { HttpTypes } from "@medusajs/types"
import MobileSearch from "@modules/common/components/mobile-search"

interface MobileSearchButtonProps {
  region: HttpTypes.StoreRegion
}

const MobileSearchButton: React.FC<MobileSearchButtonProps> = ({ region }) => {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)

  const handleSearchClick = () => {
    setIsMobileSearchOpen(true)
  }

  const handleCloseMobileSearch = () => {
    setIsMobileSearchOpen(false)
  }

  return (
    <>
      <button 
        onClick={handleSearchClick}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label="Search"
      >
        <svg
          className="w-5 h-5 text-gray-600"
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

      <MobileSearch
        isOpen={isMobileSearchOpen}
        onClose={handleCloseMobileSearch}
        region={region}
      />
    </>
  )
}

export default MobileSearchButton

