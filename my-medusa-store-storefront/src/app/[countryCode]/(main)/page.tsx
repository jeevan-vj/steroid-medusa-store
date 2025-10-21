import { Metadata } from "next"

import Hero from "@modules/home/components/hero"
import Categories from "@modules/home/components/categories"
import NewArrivals from "@modules/home/components/new-arrivals"
import BestSellers from "@modules/home/components/best-sellers"
import FeaturedProducts from "@modules/home/components/featured-products"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"

export const metadata: Metadata = {
  title: "Your Store - Premium Products & Great Deals",
  description:
    "Discover amazing products at great prices. Shop the latest trends and exclusive deals with fast delivery and secure payment.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  const { collections } = await listCollections({
    fields: "id, handle, title",
  })

  if (!region) {
    return null
  }

  return (
    <>
      <Hero />
      <Categories />
      <NewArrivals region={region} countryCode={countryCode} />
      <BestSellers region={region} countryCode={countryCode} />
      {collections && collections.length > 0 && (
        <div className="py-12 bg-gray-1">
          <ul className="flex flex-col gap-x-6">
            <FeaturedProducts collections={collections} region={region} />
          </ul>
        </div>
      )}
    </>
  )
}
