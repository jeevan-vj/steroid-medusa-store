"use client"

import { useState } from "react"

type PriceFilterProps = {
  priceRange: { min: number; max: number }
  onPriceChange: (range: { min: number; max: number }) => void
}

const PriceFilter = ({ priceRange, onPriceChange }: PriceFilterProps) => {
  const [toggleDropdown, setToggleDropdown] = useState(true)
  const [selectedPrice, setSelectedPrice] = useState(priceRange)

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'min' | 'max') => {
    const value = parseInt(e.target.value)
    const newRange = { ...selectedPrice, [type]: value }
    setSelectedPrice(newRange)
    onPriceChange(newRange)
  }

  return (
    <div className="bg-white shadow-1 rounded-lg">
      <div
        onClick={() => setToggleDropdown(!toggleDropdown)}
        className="cursor-pointer flex items-center justify-between py-3 pl-6 pr-5.5"
      >
        <p className="text-dark">Price</p>
        <button
          onClick={() => setToggleDropdown(!toggleDropdown)}
          aria-label="button for price dropdown"
          className={`text-dark ease-out duration-200 ${
            toggleDropdown && 'rotate-180'
          }`}
        >
          <svg
            className="fill-current"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M4.43057 8.51192C4.70014 8.19743 5.17361 8.161 5.48811 8.43057L12 14.0122L18.5119 8.43057C18.8264 8.16101 19.2999 8.19743 19.5695 8.51192C19.839 8.82642 19.8026 9.29989 19.4881 9.56946L12.4881 15.5695C12.2072 15.8102 11.7928 15.8102 11.5119 15.5695L4.51192 9.56946C4.19743 9.29989 4.161 8.82641 4.43057 8.51192Z"
              fill=""
            />
          </svg>
        </button>
      </div>

      <div className={`p-6 ${toggleDropdown ? 'block' : 'hidden'}`}>
        <div className="price-range">
          <div className="mb-4">
            <label className="block text-sm text-dark mb-2">Price Range</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="999"
                value={selectedPrice.min}
                onChange={(e) => handlePriceChange(e, 'min')}
                className="w-20 px-2 py-1 border border-gray-3 rounded text-sm"
                placeholder="Min"
              />
              <span className="text-gray-4">-</span>
              <input
                type="number"
                min="0"
                max="999"
                value={selectedPrice.max}
                onChange={(e) => handlePriceChange(e, 'max')}
                className="w-20 px-2 py-1 border border-gray-3 rounded text-sm"
                placeholder="Max"
              />
            </div>
          </div>

          <div className="price-amount flex items-center justify-between pt-4">
            <div className="text-custom-xs text-dark-4 flex rounded border border-gray-3/80">
              <span className="block border-r border-gray-3/80 px-2.5 py-1.5">
                $
              </span>
              <span className="block px-3 py-1.5">
                {selectedPrice.min}
              </span>
            </div>

            <div className="text-custom-xs text-dark-4 flex rounded border border-gray-3/80">
              <span className="block border-r border-gray-3/80 px-2.5 py-1.5">
                $
              </span>
              <span className="block px-3 py-1.5">
                {selectedPrice.max}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PriceFilter
