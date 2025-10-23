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
      className={`absolute -top-1 -right-1 bg-red text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 ${className}`}
      aria-label={`${count} items in cart`}
    >
      {displayCount}
    </span>
  )
}

export default CartBadge
