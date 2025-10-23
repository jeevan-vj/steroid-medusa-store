"use client"

import { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "@lib/util/get-product-price"
import { addToCart } from "@lib/data/cart"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import Image from "next/image"
import { useState, useEffect, memo } from "react"
import { useParams, useRouter } from "next/navigation"

const ProductCard = memo(function ProductCard({
  product,
  region,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
  })

  const price = cheapestPrice || variantPrice
  const originalPrice = price?.calculated_price
  const discountedPrice = price?.original_price

  // State for interactions
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  
  const router = useRouter()
  const params = useParams()
  const countryCode = params.countryCode as string

  // Rating data from metadata or defaults
  const rating = product.metadata?.rating || 5
  const reviewCount = product.metadata?.review_count || 32 // Fixed default to avoid hydration mismatch

  // Load wishlist state from localStorage
  useEffect(() => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]')
    setIsWishlisted(wishlist.includes(product.id))
  }, [product.id])

  const handleAddToCart = async () => {
    if (!product.variants || product.variants.length === 0) return

    setIsAdding(true)
    setError(null)
    setSuccess(false)
    
    try {
      await addToCart({
        variantId: product.variants[0].id,
        quantity: 1,
        countryCode,
      })
      
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
    } catch (error: any) {
      console.error("Error adding to cart:", error)
      setError(error.message || "Failed to add item to cart")
      setTimeout(() => setError(null), 3000)
    } finally {
      setIsAdding(false)
    }
  }

  const handleQuickView = () => {
    router.push(`/${countryCode}/products/${product.handle}`)
  }

  const handleWishlistToggle = () => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]')
    
    if (isWishlisted) {
      const updatedWishlist = wishlist.filter((id: string) => id !== product.id)
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist))
      setIsWishlisted(false)
    } else {
      wishlist.push(product.id)
      localStorage.setItem('wishlist', JSON.stringify(wishlist))
      setIsWishlisted(true)
    }
  }

  return (
    <div className="group">
      <div className="relative overflow-hidden rounded-lg bg-gray-1 min-h-[403px]">
        <div className="text-center px-4 py-7.5">
          <h3 className="font-medium text-dark ease-out duration-200 hover:text-blue mb-1.5 line-clamp-2 min-h-[48px]">
            <LocalizedClientLink href={`/products/${product.handle}`}>
              {product.title}
            </LocalizedClientLink>
          </h3>

          <span className="flex items-center justify-center gap-2 font-medium text-lg">
            {price && (
              <>
                <span className="text-dark">
                  {price.calculated_price_number_formatted}
                </span>
                {discountedPrice && originalPrice !== discountedPrice && (
                  <span className="text-dark-4 line-through">
                    {price.original_price_number_formatted}
                  </span>
                )}
              </>
            )}
          </span>
        </div>

        <LocalizedClientLink
          href={`/products/${product.handle}`}
          className="flex justify-center items-center"
        >
          <div className="relative w-[280px] h-[280px]">
            <Thumbnail
              thumbnail={product.thumbnail}
              images={product.images}
              size="full"
            />
          </div>
        </LocalizedClientLink>

        {/* Action buttons - slide up from bottom on hover */}
        <div className="absolute left-0 bottom-0 translate-y-full w-full flex flex-col items-center gap-2.5 pb-5 ease-linear duration-200 group-hover:translate-y-0">
          {/* Success Message */}
          {success && (
            <div className="w-full bg-green-50 border border-green-200 rounded-[5px] p-2 text-green-600 text-xs text-center animate-pulse">
              ✓ Added to cart!
            </div>
          )}
          
          {/* Error Message */}
          {error && (
            <div className="w-full bg-red-50 border border-red-200 rounded-[5px] p-2 text-red-600 text-xs text-center animate-pulse">
              {error}
            </div>
          )}
          
          <div className="flex items-center justify-center gap-2.5 w-full">
            {/* Quick View Button */}
            <button
              onClick={handleQuickView}
              aria-label="View product details"
              className="flex items-center justify-center w-9 h-9 rounded-[5px] shadow-1 ease-out duration-200 text-dark bg-white hover:text-blue hover:scale-105 transition-transform"
            >
              <svg
                className="fill-current"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.99992 5.49996C6.61921 5.49996 5.49992 6.61925 5.49992 7.99996C5.49992 9.38067 6.61921 10.5 7.99992 10.5C9.38063 10.5 10.4999 9.38067 10.4999 7.99996C10.4999 6.61925 9.38063 5.49996 7.99992 5.49996ZM6.49992 7.99996C6.49992 7.17153 7.17149 6.49996 7.99992 6.49996C8.82835 6.49996 9.49992 7.17153 9.49992 7.99996C9.49992 8.82839 8.82835 9.49996 7.99992 9.49996C7.17149 9.49996 6.49992 8.82839 6.49992 7.99996Z"
                  fill=""
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.99992 2.16663C4.9905 2.16663 2.96345 3.96942 1.78696 5.49787L1.76575 5.52543C1.49968 5.87098 1.25463 6.18924 1.08838 6.56556C0.910348 6.96854 0.833252 7.40775 0.833252 7.99996C0.833252 8.59217 0.910348 9.03138 1.08838 9.43436C1.25463 9.81068 1.49968 10.1289 1.76575 10.4745L1.78696 10.5021C2.96345 12.0305 4.9905 13.8333 7.99992 13.8333C11.0093 13.8333 13.0364 12.0305 14.2129 10.5021L14.2341 10.4745C14.5002 10.1289 14.7452 9.81069 14.9115 9.43436C15.0895 9.03138 15.1666 8.59217 15.1666 7.99996C15.1666 7.40775 15.0895 6.96854 14.9115 6.56556C14.7452 6.18923 14.5002 5.87097 14.2341 5.52541L14.2129 5.49787C13.0364 3.96942 11.0093 2.16663 7.99992 2.16663ZM2.5794 6.10783C3.66568 4.69657 5.43349 3.16663 7.99992 3.16663C10.5663 3.16663 12.3342 4.69657 13.4204 6.10783C13.7128 6.48769 13.8841 6.71466 13.9967 6.96966C14.102 7.20797 14.1666 7.49925 14.1666 7.99996C14.1666 8.50067 14.102 8.79195 13.9967 9.03026C13.8841 9.28526 13.7128 9.51223 13.4204 9.89209C12.3342 11.3033 10.5663 12.8333 7.99992 12.8333C5.43349 12.8333 3.66568 11.3033 2.5794 9.89209C2.28701 9.51223 2.11574 9.28525 2.00309 9.03026C1.89781 8.79195 1.83325 8.50067 1.83325 7.99996C1.83325 7.49925 1.89781 7.20797 2.00309 6.96966C2.11574 6.71466 2.28701 6.48769 2.5794 6.10783Z"
                  fill=""
                />
              </svg>
            </button>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={isAdding}
              className={`inline-flex font-medium text-custom-sm py-[7px] px-5 rounded-[5px] ease-out duration-200 transition-all ${
                success 
                  ? "bg-green-500 text-white" 
                  : isAdding 
                    ? "bg-blue-dark text-white" 
                    : "bg-blue text-white hover:bg-blue-dark hover:scale-105"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {success ? "✓ Added!" : isAdding ? "Adding..." : "Add to cart"}
            </button>

            {/* Wishlist Button */}
            <button
              onClick={handleWishlistToggle}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`flex items-center justify-center w-9 h-9 rounded-[5px] shadow-1 ease-out duration-200 transition-all hover:scale-105 ${
                isWishlisted 
                  ? "text-red-500 bg-red-50" 
                  : "text-dark bg-white hover:text-blue"
              }`}
            >
              <svg
                className="fill-current"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M3.74949 2.94946C2.6435 3.45502 1.83325 4.65749 1.83325 6.0914C1.83325 7.55633 2.43273 8.68549 3.29211 9.65318C4.0004 10.4507 4.85781 11.1118 5.694 11.7564C5.89261 11.9095 6.09002 12.0617 6.28395 12.2146C6.63464 12.491 6.94747 12.7337 7.24899 12.9099C7.55068 13.0862 7.79352 13.1667 7.99992 13.1667C8.20632 13.1667 8.44916 13.0862 8.75085 12.9099C9.05237 12.7337 9.3652 12.491 9.71589 12.2146C9.90982 12.0617 10.1072 11.9095 10.3058 11.7564C11.142 11.1118 11.9994 10.4507 12.7077 9.65318C13.5671 8.68549 14.1666 7.55633 14.1666 6.0914C14.1666 4.65749 13.3563 3.45502 12.2503 2.94946C11.1759 2.45832 9.73214 2.58839 8.36016 4.01382C8.2659 4.11175 8.13584 4.16709 7.99992 4.16709C7.864 4.16709 7.73393 4.11175 7.63967 4.01382C6.26769 2.58839 4.82396 2.45832 3.74949 2.94946ZM7.99992 2.97255C6.45855 1.5935 4.73256 1.40058 3.33376 2.03998C1.85639 2.71528 0.833252 4.28336 0.833252 6.0914C0.833252 7.86842 1.57358 9.22404 2.5444 10.3172C3.32183 11.1926 4.2734 11.9253 5.1138 12.5724C5.30431 12.7191 5.48911 12.8614 5.66486 12.9999C6.00636 13.2691 6.37295 13.5562 6.74447 13.7733C7.11582 13.9903 7.53965 14.1667 7.99992 14.1667C8.46018 14.1667 8.88401 13.9903 9.25537 13.7733C9.62689 13.5562 9.99348 13.2691 10.335 12.9999C10.5107 12.8614 10.6955 12.7191 10.886 12.5724C11.7264 11.9253 12.678 11.1926 13.4554 10.3172C14.4263 9.22404 15.1666 7.86842 15.1666 6.0914C15.1666 4.28336 14.1434 2.71528 12.6661 2.03998C11.2673 1.40058 9.54129 1.5935 7.99992 2.97255Z"
                  fill=""
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Star Rating */}
      <div className="flex items-center justify-center gap-2 mt-3">
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={`w-4 h-4 ${i < rating ? 'text-[#FBB040]' : 'text-gray-300'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <span className="text-custom-sm text-gray-600">({reviewCount})</span>
      </div>
    </div>
  )
}, (prevProps, nextProps) => {
  return prevProps.product.id === nextProps.product.id &&
         prevProps.region.id === nextProps.region.id
})

export default ProductCard
