"use client"

import { useState, useEffect, useRef } from "react"
import { SortOptions } from "../refinement-list/sort-products"

type SortDropdownProps = {
  sortBy: SortOptions
  onSortChange: (sortBy: SortOptions) => void
}

const SortDropdown = ({ sortBy, onSortChange }: SortDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)

  const options = [
    { value: "created_at", label: "Latest Products" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
  ]

  const selectedOption = options.find(option => option.value === sortBy) || options[0]

  // Function to close the dropdown when a click occurs outside the component
  const handleClickOutside = (event: MouseEvent) => {
    if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
      setIsOpen(false)
    }
  }

  useEffect(() => {
    // Add a click event listener to the document
    document.addEventListener("click", handleClickOutside)

    // Clean up the event listener when the component unmounts
    return () => {
      document.removeEventListener("click", handleClickOutside)
    }
  }, [])

  const toggleDropdown = () => {
    setIsOpen(!isOpen)
  }

  const handleOptionClick = (option: typeof options[0]) => {
    onSortChange(option.value as SortOptions)
    setIsOpen(false)
  }

  return (
    <div
      className="custom-select custom-select-2 flex-shrink-0 relative"
      ref={selectRef}
    >
      <div
        className={`select-selected whitespace-nowrap ${
          isOpen ? "select-arrow-active" : ""
        }`}
        onClick={toggleDropdown}
      >
        {selectedOption.label}
      </div>
      <div className={`select-items ${isOpen ? "" : "select-hide"}`}>
        {options.map((option, index) => (
          <div
            key={index}
            onClick={() => handleOptionClick(option)}
            className={`select-item ${
              selectedOption === option ? "same-as-selected" : ""
            }`}
          >
            {option.label}
          </div>
        ))}
      </div>
    </div>
  )
}

export default SortDropdown
