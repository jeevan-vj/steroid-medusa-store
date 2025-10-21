import { listCategories } from "@lib/data/categories"
import CategoriesCarousel from "./categories-carousel"

export default async function Categories() {
  const categories = await listCategories({ limit: 6 })

  if (!categories || categories.length === 0) {
    return null
  }

  return <CategoriesCarousel categories={categories} />
}
