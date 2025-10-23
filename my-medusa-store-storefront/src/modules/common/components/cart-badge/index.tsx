import React from "react"

interface CartBadgeProps {
  count: number
  className?: string
}

const CartBadge: React.FC<CartBadgeProps> = ({ count, className = "" }) => {
  if (count === 0) return null

  const displayCount = count > 99 ? "99+" : count.toString()

  return (
    <span
      className={`absolute -right-1 -top-1 bg-blue text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center z-10 ${className}`}
      aria-label={`${count} items in cart`}
    >
      {displayCount}
    </span>
  )
}

export default CartBadge
