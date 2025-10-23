import { Suspense } from "react"
import { Metadata } from "next"
import { getRegion } from "@lib/data/regions"
import { searchProducts } from "@lib/data/search"
import { HttpTypes } from "@medusajs/types"
import ProductPreview from "@modules/products/components/product-preview"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"

export const metadata: Metadata = {
  title: "Search",
  description: "Search for products",
}

interface SearchPageProps {
  searchParams: { q?: string }
  params: { countryCode: string }
}

export default async function SearchPage({ searchParams, params }: SearchPageProps) {
  const { q } = searchParams
  const region = await getRegion(params.countryCode)

  if (!region) {
    return <div>Region not found</div>
  }

  if (!q) {
    return (
      <div className="content-container py-6 pt-32">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Search Products</h1>
          <p className="text-gray-600">Enter a search term to find products</p>
        </div>
      </div>
    )
  }

  return (
    <div className="content-container py-6 pt-32">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">
          Search Results for "{q}"
        </h1>
        <p className="text-gray-600">Find the perfect products for you</p>
      </div>

      <Suspense fallback={<SkeletonProductGrid />}>
        <SearchResults query={q} region={region} />
      </Suspense>
    </div>
  )
}

async function SearchResults({ 
  query, 
  region 
}: { 
  query: string
  region: HttpTypes.StoreRegion 
}) {
  const { products, count } = await searchProducts({
    query,
    limit: 24,
    regionId: region.id,
  })

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">No products found</h2>
        <p className="text-gray-600">
          Try adjusting your search terms or browse our categories
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="mb-6">
        <p className="text-gray-600">
          Found {count} product{count !== 1 ? 's' : ''} for "{query}"
        </p>
      </div>

      <ul className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} />
          </li>
        ))}
      </ul>
    </>
  )
}

