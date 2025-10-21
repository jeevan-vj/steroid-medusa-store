"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

type MenuItem = {
  title: string
  path: string
  newTab?: boolean
}

type DropdownProps = {
  menuItem: {
    title: string
    path: string
    submenu: MenuItem[]
  }
  stickyMenu?: boolean
}

export default function Dropdown({ menuItem, stickyMenu }: DropdownProps) {
  return (
    <li className="group relative">
      <span
        className={`hover:text-blue text-custom-sm font-medium text-dark flex items-center gap-1 cursor-pointer ${
          stickyMenu ? "xl:py-4" : "xl:py-6"
        }`}
      >
        {menuItem.title}
        <svg
          className="fill-current transition-transform duration-200 group-hover:rotate-180"
          width="14"
          height="8"
          viewBox="0 0 14 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M1.41444 1.03563L1.41443 1.03565L1.41725 1.0384L6.76725 6.2634L7.00126 6.49194L7.23418 6.26229L12.5842 0.987287L12.5842 0.987293L12.5858 0.985629C12.6807 0.890804 12.8196 0.890804 12.9144 0.985629C13.009 1.08018 13.0093 1.21861 12.9153 1.31341C12.915 1.31368 12.9147 1.31395 12.9144 1.31422L7.16652 6.96217L7.16651 6.96216L7.16444 6.96422C7.06814 7.06053 7.02327 7.06659 7.00015 7.06659C6.94122 7.06659 6.89018 7.05216 6.8204 6.99902L1.08502 1.36339C0.991024 1.26859 0.991301 1.13018 1.08585 1.03563C1.18067 0.940804 1.31962 0.940804 1.41444 1.03563Z"
            fill=""
            stroke=""
            strokeWidth="0.666667"
          />
        </svg>
      </span>

      <ul className="flex-col gap-0 min-w-max xl:w-[193px] mt-2 lg:mt-0 bg-white shadow-2 ease-in duration-200 py-2.5 rounded-md border border-gray-3 left-0 hidden xl:translate-y-10 xl:opacity-0 xl:invisible xl:absolute xl:flex xl:group-hover:translate-y-0 xl:group-hover:opacity-100 xl:group-hover:visible z-50">
        {menuItem.submenu.map((item, key) => (
          <li key={key} className="hover:bg-gray-1">
            <LocalizedClientLink
              href={item.path}
              className="block px-4 py-2 text-custom-sm text-dark-3 hover:text-blue transition-colors duration-200"
            >
              {item.title}
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </li>
  )
}
