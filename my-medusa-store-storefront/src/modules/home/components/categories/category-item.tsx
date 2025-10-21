import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type CategoryItemProps = {
  category: HttpTypes.StoreProductCategory
}

// Map category names to image files
const categoryImageMap: Record<string, string> = {
  "pants": "/images/categories/categories-02.png",
  "shirts": "/images/categories/categories-03.png",
  "sweatshirts": "/images/categories/categories-05.png",
  "merch": "/images/categories/categories-04.png",
  "shorts": "/images/categories/categories-06.png",
  "hoodies": "/images/categories/categories-07.png",
}

const CategoryItem = ({ category }: CategoryItemProps) => {
  // Get image from metadata or map by handle/name
  const categoryImage = 
    (category.metadata?.image as string) ||
    categoryImageMap[category.handle] ||
    categoryImageMap[category.name?.toLowerCase()] ||
    "/images/categories/categories-01.png"

  return (
    <LocalizedClientLink
      href={`/categories/${category.handle}`}
      className="group flex flex-col items-center"
    >
      <div className="max-w-[130px] w-full bg-[#F2F3F8] h-32.5 rounded-full flex items-center justify-center mb-4">
        <Image
          src={categoryImage}
          alt={category.name}
          width={82}
          height={62}
          className="object-contain"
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

