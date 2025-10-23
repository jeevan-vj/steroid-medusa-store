import React from "react"

interface ShoppingBagIconProps {
  className?: string
  size?: number
}

const ShoppingBagIcon: React.FC<ShoppingBagIconProps> = ({ 
  className = "w-6 h-6", 
  size = 24 
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Shopping cart"
    >
      {/* Cart body */}
      <path
        d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V17C17 18.1 16.1 19 15 19H9C7.9 19 7 18.1 7 17V13M17 13H7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Left wheel */}
      <circle
        cx="7.5"
        cy="19.5"
        r="2"
        fill="currentColor"
      />
      {/* Right wheel */}
      <circle
        cx="16.5"
        cy="19.5"
        r="2"
        fill="currentColor"
      />
    </svg>
  )
}

export default ShoppingBagIcon
