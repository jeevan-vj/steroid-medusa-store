"use client"

import { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "@lib/util/get-product-price"
import { useParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import ProductActions from "@modules/products/components/product-preview/product-actions"
import RevealAnimation from "@modules/common/components/reveal-animation"
import { memo } from "react"

type ProductListItemProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  index?: number
}

const ProductListItem = memo(({ product, region, index = 0 }: ProductListItemProps) => {
  const params = useParams()
  const countryCode = params.countryCode as string

  const { cheapestPrice } = getProductPrice({
    product,
  })

  return (
    <RevealAnimation index={index}>
      <div className="group relative bg-white rounded-lg shadow-1 overflow-hidden hover:shadow-lg transition-shadow duration-200">
        <div className="flex flex-col sm:flex-row">
          {/* Product Image */}
          <div className="relative w-full sm:w-48 h-48 sm:h-48 flex-shrink-0">
            <Link href={`/${countryCode}/products/${product.handle}`}>
              <Image
                src={product.thumbnail || "/images/product-placeholder.png"}
                alt={product.title}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 384px"
                priority={index < 4}
                loading={index < 4 ? "eager" : "lazy"}
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
              />
            </Link>
            
            {/* Product Actions Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
              <ProductActions product={product} region={region} />
            </div>
          </div>

          {/* Product Details */}
          <div className="flex-1 p-6">
            <div className="flex flex-col h-full">
              {/* Product Title */}
              <Link href={`/${countryCode}/products/${product.handle}`}>
                <h3 className="text-lg font-semibold text-dark hover:text-blue transition-colors duration-200 mb-2">
                  {product.title}
                </h3>
              </Link>

              {/* Product Description */}
              {product.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {product.description}
                </p>
              )}

              {/* Price */}
              <div className="flex items-center gap-2 mb-4">
                {cheapestPrice && (
                  <span className="text-xl font-bold text-dark">
                    {cheapestPrice.calculated_price}
                  </span>
                )}
              </div>

              {/* Product Meta */}
              <div className="flex items-center justify-between mt-auto">
                {/* Rating */}
                <div className="flex items-center gap-1">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className="w-4 h-4 text-yellow-400 fill-current"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">(0)</span>
                </div>

                {/* Availability */}
                <div className="text-sm">
                  {product.variants?.some(variant => 
                    variant.inventory_quantity && variant.inventory_quantity > 0
                  ) ? (
                    <span className="text-green-600">In Stock</span>
                  ) : (
                    <span className="text-red-600">Out of Stock</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RevealAnimation>
  )
}, (prevProps, nextProps) => {
  return prevProps.product.id === nextProps.product.id &&
         prevProps.region.id === nextProps.region.id &&
         prevProps.index === nextProps.index
})

export default ProductListItem