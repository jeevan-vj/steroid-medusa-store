import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductActions from "./product-actions"
import Image from "next/image"

export default async function ProductPreview({
  product,
  isFeatured,
  region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({
    product,
  })

  // Calculate rating display (placeholder for now, can be linked to actual reviews)
  const rating = 5
  const reviewCount = Math.floor(Math.random() * 50) + 10

  return (
    <div className="group">
      <div className="relative overflow-hidden flex items-center justify-center rounded-lg bg-white shadow-1 min-h-[270px] mb-4">
        <LocalizedClientLink href={`/products/${product.handle}`}>
          <Image
            src={product.thumbnail || "/images/product-placeholder.png"}
            alt={product.title}
            width={250}
            height={250}
            className="object-contain"
          />
        </LocalizedClientLink>

        {/* Action Buttons - Slide up on hover */}
        <ProductActions product={product} region={region} />
      </div>

      {/* Rating */}
      <div className="flex items-center gap-2.5 mb-2">
        <div className="flex items-center gap-1">
          {[...Array(rating)].map((_, i) => (
            <Image
              key={i}
              src="/images/icons/icon-star.svg"
              alt="star icon"
              width={15}
              height={15}
            />
          ))}
        </div>
        <p className="text-custom-sm">({reviewCount})</p>
      </div>

      {/* Product Title */}
      <h3 className="font-medium text-dark ease-out duration-200 hover:text-blue mb-1.5">
        <LocalizedClientLink href={`/products/${product.handle}`}>
          {product.title}
        </LocalizedClientLink>
      </h3>

      {/* Price */}
      <span className="flex items-center gap-2 font-medium text-lg">
        {cheapestPrice && (
          <>
            <span className="text-dark">
              {cheapestPrice.calculated_price_number_formatted}
            </span>
            {cheapestPrice.original_price_number_formatted !==
              cheapestPrice.calculated_price_number_formatted && (
              <span className="text-dark-4 line-through">
                {cheapestPrice.original_price_number_formatted}
              </span>
            )}
          </>
        )}
      </span>
    </div>
  )
}
