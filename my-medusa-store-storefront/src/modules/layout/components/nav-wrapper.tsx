"use client"

import { useEffect } from "react"
import { StoreRegion } from "@medusajs/types"
import { useSearch } from "@lib/context/search-context"
import SearchInput from "@modules/common/components/search-input-fallback"
import MobileSearchButton from "@modules/layout/components/mobile-search-button-global"

interface NavWrapperProps {
  regions: StoreRegion[] | null
}

export default function NavWrapper({ regions }: NavWrapperProps) {
  const { setRegion } = useSearch()

  useEffect(() => {
    console.log('NavWrapper mounted with regions:', regions)
    if (regions?.[0]) {
      console.log('Setting region:', regions[0])
      setRegion(regions[0])
    }
  }, [regions, setRegion])

  return (
    <>
      {/* Desktop Search Input */}
      <div className="hidden lg:block w-full lg:w-auto">
        <SearchInput />
      </div>

      {/* Mobile Search Button - Icon Only */}
      <div className="lg:hidden">
        <MobileSearchButton />
      </div>
    </>
  )
}
