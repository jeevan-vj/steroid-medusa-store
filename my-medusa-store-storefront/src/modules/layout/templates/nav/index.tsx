import { Suspense } from "react"
import { listRegions } from "@lib/data/regions"
import { listCollections } from "@lib/data/collections"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"
import Dropdown from "@modules/layout/components/dropdown-menu"
import NavWrapper from "@modules/layout/components/nav-wrapper"

export default async function Nav() {
  const regions = await listRegions().then((regions: StoreRegion[]) => regions)
  const { collections } = await listCollections({
    fields: "id, handle, title",
  })

  console.log('Nav regions:', regions)
  console.log('Nav collections:', collections)

  const pagesMenu = {
    title: "Pages",
    path: "#",
    submenu: [
      { title: "Shop", path: "/store" },
      { title: "Cart", path: "/cart" },
      { title: "Account", path: "/account" },
      { title: "Orders", path: "/account/orders" },
    ],
  }

  const collectionsMenu = {
    title: "Collections",
    path: "#",
    submenu: collections
      ? collections.map((collection) => ({
          title: collection.title,
          path: `/collections/${collection.handle}`,
        }))
      : [],
  }

  return (
    <header className="fixed left-0 top-0 w-full z-[99999] bg-white shadow transition-all ease-in-out duration-300">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-7.5 xl:px-0">
        {/* Header Top - Mobile-First Single Row */}
        <div className="flex items-center justify-between py-3 sm:py-4">
          {/* Logo */}
          <LocalizedClientLink className="flex-shrink-0" href="/">
            <span className="font-bold text-xl sm:text-2xl text-dark">Steroid Hub</span>
          </LocalizedClientLink>
          
          {/* Mobile Icons Row - Only on Mobile */}
          <div className="flex items-center gap-3 sm:hidden">
            {/* Search Icon - Mobile Only */}
            <NavWrapper regions={regions} />
            
            {/* Account Icon - Mobile Only */}
            <LocalizedClientLink
              href="/account"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Account"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-gray-700"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 1.25C9.37666 1.25 7.25001 3.37665 7.25001 6C7.25001 8.62335 9.37666 10.75 12 10.75C14.6234 10.75 16.75 8.62335 16.75 6C16.75 3.37665 14.6234 1.25 12 1.25ZM8.75001 6C8.75001 4.20507 10.2051 2.75 12 2.75C13.7949 2.75 15.25 4.20507 15.25 6C15.25 7.79493 13.7949 9.25 12 9.25C10.2051 9.25 8.75001 7.79493 8.75001 6Z"
                  fill="currentColor"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 12.25C9.68646 12.25 7.55494 12.7759 5.97546 13.6643C4.4195 14.5396 3.25001 15.8661 3.25001 17.5L3.24995 17.602C3.24882 18.7638 3.2474 20.222 4.52642 21.2635C5.15589 21.7761 6.03649 22.1406 7.22622 22.3815C8.41927 22.6229 9.97424 22.75 12 22.75C14.0258 22.75 15.5808 22.6229 16.7738 22.3815C17.9635 22.1406 18.8441 21.7761 19.4736 21.2635C20.7526 20.222 20.7512 18.7638 20.7501 17.602L20.75 17.5C20.75 15.8661 19.5805 14.5396 18.0246 13.6643C16.4451 12.7759 14.3136 12.25 12 12.25ZM4.75001 17.5C4.75001 16.6487 5.37139 15.7251 6.71085 14.9717C8.02681 14.2315 9.89529 13.75 12 13.75C14.1047 13.75 15.9732 14.2315 17.2892 14.9717C18.6286 15.7251 19.25 16.6487 19.25 17.5C19.25 18.8078 19.2097 19.544 18.5264 20.1004C18.1559 20.4022 17.5365 20.6967 16.4762 20.9113C15.4193 21.1252 13.9742 21.25 12 21.25C10.0258 21.25 8.58075 21.1252 7.5238 20.9113C6.46354 20.6967 5.84413 20.4022 5.4736 20.1004C4.79033 19.544 4.75001 18.8078 4.75001 17.5Z"
                  fill="currentColor"
                />
              </svg>
            </LocalizedClientLink>

            {/* Cart with Badge */}
            <Suspense fallback={<div className="w-6 h-6" />}>
              <CartButton />
            </Suspense>

            {/* Menu - Mobile Only */}
            <SideMenu regions={regions} />
          </div>

          {/* Desktop Layout - Hidden on Mobile */}
          <div className="hidden sm:flex items-center gap-7.5">
            {/* Desktop Search */}
            <div className="hidden lg:block">
              <NavWrapper regions={regions} />
            </div>
            
            {/* Desktop Account with Text */}
            <LocalizedClientLink
              href="/account"
              className="flex items-center gap-2.5"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 1.25C9.37666 1.25 7.25001 3.37665 7.25001 6C7.25001 8.62335 9.37666 10.75 12 10.75C14.6234 10.75 16.75 8.62335 16.75 6C16.75 3.37665 14.6234 1.25 12 1.25ZM8.75001 6C8.75001 4.20507 10.2051 2.75 12 2.75C13.7949 2.75 15.25 4.20507 15.25 6C15.25 7.79493 13.7949 9.25 12 9.25C10.2051 9.25 8.75001 7.79493 8.75001 6Z"
                  fill="#3C50E0"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 12.25C9.68646 12.25 7.55494 12.7759 5.97546 13.6643C4.4195 14.5396 3.25001 15.8661 3.25001 17.5L3.24995 17.602C3.24882 18.7638 3.2474 20.222 4.52642 21.2635C5.15589 21.7761 6.03649 22.1406 7.22622 22.3815C8.41927 22.6229 9.97424 22.75 12 22.75C14.0258 22.75 15.5808 22.6229 16.7738 22.3815C17.9635 22.1406 18.8441 21.7761 19.4736 21.2635C20.7526 20.222 20.7512 18.7638 20.7501 17.602L20.75 17.5C20.75 15.8661 19.5805 14.5396 18.0246 13.6643C16.4451 12.7759 14.3136 12.25 12 12.25ZM4.75001 17.5C4.75001 16.6487 5.37139 15.7251 6.71085 14.9717C8.02681 14.2315 9.89529 13.75 12 13.75C14.1047 13.75 15.9732 14.2315 17.2892 14.9717C18.6286 15.7251 19.25 16.6487 19.25 17.5C19.25 18.8078 19.2097 19.544 18.5264 20.1004C18.1559 20.4022 17.5365 20.6967 16.4762 20.9113C15.4193 21.1252 13.9742 21.25 12 21.25C10.0258 21.25 8.58075 21.1252 7.5238 20.9113C6.46354 20.6967 5.84413 20.4022 5.4736 20.1004C4.79033 19.544 4.75001 18.8078 4.75001 17.5Z"
                  fill="#3C50E0"
                />
              </svg>
              <div>
                <span className="block text-2xs text-dark-4 uppercase">
                  account
                </span>
                <p className="font-medium text-custom-sm text-dark">
                  Sign In
                </p>
              </div>
            </LocalizedClientLink>

            {/* Desktop Cart with Text */}
            <Suspense fallback={<div className="w-6 h-6" />}>
              <CartButton />
            </Suspense>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="border-t border-gray-3">
          <div className="flex items-center justify-between">
            <div className="hidden xl:flex w-auto h-auto items-center justify-between">
              <nav>
                <ul className="flex xl:items-center flex-row gap-6">
                  <li className="group relative before:w-0 before:h-[3px] before:bg-blue before:absolute before:left-0 before:top-0 before:rounded-b-[3px] before:ease-out before:duration-200 hover:before:w-full">
                    <LocalizedClientLink
                      href="/"
                      className="hover:text-blue text-custom-sm font-medium text-dark flex xl:py-6"
                    >
                      Popular
                    </LocalizedClientLink>
                  </li>

                  <li className="group relative before:w-0 before:h-[3px] before:bg-blue before:absolute before:left-0 before:top-0 before:rounded-b-[3px] before:ease-out before:duration-200 hover:before:w-full">
                    <LocalizedClientLink
                      href="/store"
                      className="hover:text-blue text-custom-sm font-medium text-dark flex xl:py-6"
                    >
                      Shop
                    </LocalizedClientLink>
                  </li>

                  <li className="group relative before:w-0 before:h-[3px] before:bg-blue before:absolute before:left-0 before:top-0 before:rounded-b-[3px] before:ease-out before:duration-200 hover:before:w-full">
                    <LocalizedClientLink
                      href="/contact"
                      className="hover:text-blue text-custom-sm font-medium text-dark flex xl:py-6"
                    >
                      Contact
                    </LocalizedClientLink>
                  </li>

                  <Dropdown menuItem={pagesMenu} />
                  {collections && collections.length > 0 && (
                    <Dropdown menuItem={collectionsMenu} />
                  )}
                </ul>
              </nav>
            </div>

            <div className="hidden xl:block">
              <ul className="flex items-center gap-5.5">
                <li className="py-4">
                  <LocalizedClientLink
                    href="/store"
                    className="flex items-center gap-1.5 font-medium text-custom-sm text-white bg-red px-4 py-2 rounded hover:bg-red-dark transition-colors duration-200"
                  >
                    Best Selling
                    <span className="text-2xs bg-white text-red px-2 py-0.5 rounded-full ml-1">
                      SALE
                    </span>
                  </LocalizedClientLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
