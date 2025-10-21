import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type CategoryItemProps = {
  category: HttpTypes.StoreProductCategory
}

// Map category names to image files (matching reference site)
const categoryImageMap: Record<string, string> = {
  "televisions": "/images/categories/categories-01.png",
  "laptop-pc": "/images/categories/categories-02.png",
  "laptop & pc": "/images/categories/categories-02.png",
  "mobile-tablets": "/images/categories/categories-03.png",
  "mobile & tablets": "/images/categories/categories-03.png",
  "games-videos": "/images/categories/categories-04.png",
  "games & videos": "/images/categories/categories-04.png",
  "home-appliances": "/images/categories/categories-05.png",
  "home appliances": "/images/categories/categories-05.png",
  "health-sports": "/images/categories/categories-06.png",
  "health & sports": "/images/categories/categories-06.png",
  "watches": "/images/categories/categories-07.png",
}

const CategoryItem = ({ category }: CategoryItemProps) => {
  // Get image from metadata or map by handle/name
  const categoryImage = 
    (category.metadata?.image as string) ||
    categoryImageMap[category.handle] ||
    categoryImageMap[category.name?.toLowerCase()] ||
    "/images/categories/categories-01.png"

  return (
    <LocalizedClientLink href={`/categories/${category.handle}`} className="group flex flex-col items-center">
      <div className="w-44 h-44 bg-[#F2F3F8] rounded-full flex items-center justify-center mb-4">
        <Image
          src={categoryImage}
          alt={category.name}
          width={100}
          height={80}
        />
      </div>

      <div className="flex justify-center">
        <h3 className="inline-block font-medium text-center text-dark bg-gradient-to-r from-blue to-blue bg-[length:0px_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 hover:bg-[length:100%_3px] group-hover:bg-[length:100%_1px] group-hover:text-blue">
          {category.name}
        </h3>
      </div>
    </LocalizedClientLink>
  )
}

export default CategoryItem

