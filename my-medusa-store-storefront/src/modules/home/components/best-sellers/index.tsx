import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import ProductCard from "@modules/products/components/product-card"
import SectionHeader from "@modules/common/components/section-header"

export default async function BestSellers({
  region,
  countryCode,
}: {
  region: HttpTypes.StoreRegion
  countryCode: string
}) {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    countryCode,
    queryParams: {
      limit: 8,
      fields: "*variants.calculated_price,+metadata",
    },
  })

  if (!products || products.length === 0) {
    return null
  }

  return (
    <section className="overflow-hidden py-17.5">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <SectionHeader
          title="Best Sellers"
          subtitle="Discover our most popular products loved by customers"
        />

        <div className="grid grid-cols-1 xsmall:grid-cols-2 small:grid-cols-3 large:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} region={region} />
          ))}
        </div>
      </div>
    </section>
  )
}
