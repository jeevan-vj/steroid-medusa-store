"use client"

import React, { useState } from "react"
import Image from "next/image"
import { HttpTypes } from "@medusajs/types"

type ProductDescriptionTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductDescriptionTabs = ({ product }: ProductDescriptionTabsProps) => {
  const [activeTab, setActiveTab] = useState("tabOne")

  const tabs = [
    {
      id: "tabOne",
      title: "Description",
    },
    {
      id: "tabTwo",
      title: "Additional Information",
    },
    {
      id: "tabThree",
      title: "Reviews",
    },
  ]

  return (
    <section className="overflow-hidden bg-gray-2 py-20" style={{ zIndex: 1 }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Tab Header */}
        <div className="flex flex-wrap items-center bg-white rounded-[10px] shadow-1 gap-5 xl:gap-12.5 py-4.5 px-4 sm:px-6">
          {tabs.map((item, key) => (
            <button
              key={key}
              onClick={() => setActiveTab(item.id)}
              className={`font-medium lg:text-lg ease-out duration-200 hover:text-blue relative before:h-0.5 before:bg-blue before:absolute before:left-0 before:bottom-0 before:ease-out before:duration-200 hover:before:w-full ${
                activeTab === item.id
                  ? "text-blue before:w-full"
                  : "text-dark before:w-0"
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {/* Description Tab */}
        <div>
          <div
            className={`flex-col sm:flex-row gap-7.5 xl:gap-12.5 mt-12.5 ${
              activeTab === "tabOne" ? "flex" : "hidden"
            }`}
          >
            <div className="max-w-[670px] w-full">
              <h2 className="font-medium text-2xl text-dark mb-7">
                Specifications:
              </h2>

              <div className="text-gray-600 leading-relaxed">
                {product.description ? (
                  <div dangerouslySetInnerHTML={{ __html: product.description }} />
                ) : (
                  <>
                    <p className="mb-6">
                      <strong>Lorem Ipsum</strong> is simply dummy text of the printing and
                      typesetting industry. Lorem Ipsum has been the
                      industry&apos;s standard dummy text ever since the 1500s,
                      when an unknown printer took a galley of type and
                      scrambled it to make a type specimen book.
                    </p>
                    <p className="mb-6">
                      It has survived not only five centuries, but also the leap
                      into electronic typesetting, remaining essentially
                      unchanged. It was popularised in the 1960s.
                    </p>
                    <p>
                      with the release of Letraset sheets containing Lorem Ipsum
                      passages, and more recently with desktop publishing
                      software like Aldus PageMaker including versions.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="max-w-[447px] w-full">
              <h2 className="font-medium text-2xl text-dark mb-7">
                Care & Maintenance:
              </h2>

              <div className="text-gray-600 leading-relaxed">
                <p className="mb-6">
                  Lorem Ipsum is simply dummy text of the printing and
                  typesetting industry. Lorem Ipsum has been the
                  industry&apos;s standard dummy text ever since the 1500s,
                  when an unknown printer took a galley of type and
                  scrambled it to make a type specimen book.
                </p>
                <p>
                  It has survived not only five centuries, but also the leap
                  into electronic typesetting, remaining essentially
                  unchanged. It was popularised in the 1960s.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Information Tab */}
        <div>
          <div
            className={`rounded-xl bg-white shadow-1 p-4 sm:p-6 mt-10 ${
              activeTab === "tabTwo" ? "block" : "hidden"
            }`}
          >
            {/* Product Information */}
            <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
              <div className="max-w-[450px] min-w-[140px] w-full">
                <p className="text-sm sm:text-base text-dark">Brand</p>
              </div>
              <div className="w-full">
                <p className="text-sm sm:text-base text-dark">
                  {product.metadata?.brand || "Steroid Hub"}
                </p>
              </div>
            </div>

            <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
              <div className="max-w-[450px] min-w-[140px] w-full">
                <p className="text-sm sm:text-base text-dark">Model</p>
              </div>
              <div className="w-full">
                <p className="text-sm sm:text-base text-dark">
                  {product.title}
                </p>
              </div>
            </div>

            <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
              <div className="max-w-[450px] min-w-[140px] w-full">
                <p className="text-sm sm:text-base text-dark">
                  Material
                </p>
              </div>
              <div className="w-full">
                <p className="text-sm sm:text-base text-dark">
                  {product.material || "Premium Quality"}
                </p>
              </div>
            </div>

            <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
              <div className="max-w-[450px] min-w-[140px] w-full">
                <p className="text-sm sm:text-base text-dark">
                  Weight
                </p>
              </div>
              <div className="w-full">
                <p className="text-sm sm:text-base text-dark">
                  {product.weight ? `${product.weight} g` : "N/A"}
                </p>
              </div>
            </div>

            <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
              <div className="max-w-[450px] min-w-[140px] w-full">
                <p className="text-sm sm:text-base text-dark">
                  Dimensions
                </p>
              </div>
              <div className="w-full">
                <p className="text-sm sm:text-base text-dark">
                  {product.length && product.width && product.height
                    ? `${product.length}L x ${product.width}W x ${product.height}H`
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
              <div className="max-w-[450px] min-w-[140px] w-full">
                <p className="text-sm sm:text-base text-dark">
                  Origin Country
                </p>
              </div>
              <div className="w-full">
                <p className="text-sm sm:text-base text-dark">
                  {product.origin_country || "Global"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Tab */}
        <div>
          <div
            className={`flex-col sm:flex-row gap-7.5 xl:gap-12.5 mt-12.5 ${
              activeTab === "tabThree" ? "flex" : "hidden"
            }`}
          >
            <div className="max-w-[570px] w-full">
              <h2 className="font-medium text-2xl text-dark mb-9">
                03 Review for this product
              </h2>

              <div className="flex flex-col gap-6">
                {/* Review Item */}
                <div className="rounded-xl bg-white shadow-1 p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <a href="#" className="flex items-center gap-4">
                      <div className="w-12.5 h-12.5 rounded-full overflow-hidden">
                        <Image
                          src="/images/users/user-01.jpg"
                          alt="author"
                          className="w-12.5 h-12.5 rounded-full overflow-hidden"
                          width={50}
                          height={50}
                        />
                      </div>

                      <div>
                        <h3 className="font-medium text-dark">
                          Davis Dorwart
                        </h3>
                        <p className="text-custom-sm">
                          Serial Entrepreneur
                        </p>
                      </div>
                    </a>

                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className="cursor-pointer text-[#FBB040]">
                          <svg
                            className="fill-current"
                            width="15"
                            height="16"
                            viewBox="0 0 15 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </svg>
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-dark mt-6">
                    "Lorem ipsum dolor sit amet, adipiscing elit. Donec
                    malesuada justo vitaeaugue suscipit beautiful
                    vehicula"
                  </p>
                </div>

                {/* Review Item */}
                <div className="rounded-xl bg-white shadow-1 p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <a href="#" className="flex items-center gap-4">
                      <div className="w-12.5 h-12.5 rounded-full overflow-hidden">
                        <Image
                          src="/images/users/user-01.jpg"
                          alt="author"
                          className="w-12.5 h-12.5 rounded-full overflow-hidden"
                          width={50}
                          height={50}
                        />
                      </div>

                      <div>
                        <h3 className="font-medium text-dark">
                          Davis Dorwart
                        </h3>
                        <p className="text-custom-sm">
                          Serial Entrepreneur
                        </p>
                      </div>
                    </a>

                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className="cursor-pointer text-[#FBB040]">
                          <svg
                            className="fill-current"
                            width="15"
                            height="16"
                            viewBox="0 0 15 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </svg>
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-dark mt-6">
                    "Lorem ipsum dolor sit amet, adipiscing elit. Donec
                    malesuada justo vitaeaugue suscipit beautiful
                    vehicula"
                  </p>
                </div>

                {/* Review Item */}
                <div className="rounded-xl bg-white shadow-1 p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <a href="#" className="flex items-center gap-4">
                      <div className="w-12.5 h-12.5 rounded-full overflow-hidden">
                        <Image
                          src="/images/users/user-01.jpg"
                          alt="author"
                          className="w-12.5 h-12.5 rounded-full overflow-hidden"
                          width={50}
                          height={50}
                        />
                      </div>

                      <div>
                        <h3 className="font-medium text-dark">
                          Davis Dorwart
                        </h3>
                        <p className="text-custom-sm">
                          Serial Entrepreneur
                        </p>
                      </div>
                    </a>

                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className="cursor-pointer text-[#FBB040]">
                          <svg
                            className="fill-current"
                            width="15"
                            height="16"
                            viewBox="0 0 15 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </svg>
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-dark mt-6">
                    "Lorem ipsum dolor sit amet, adipiscing elit. Donec
                    malesuada justo vitaeaugue suscipit beautiful
                    vehicula"
                  </p>
                </div>
              </div>
            </div>

            <div className="max-w-[550px] w-full">
              <form>
                <h2 className="font-medium text-2xl text-dark mb-3.5">
                  Add a Review
                </h2>

                <p className="mb-6">
                  Your email address will not be published. Required
                  fields are marked *
                </p>

                <div className="flex items-center gap-3 mb-7.5">
                  <span>Your Rating*</span>

                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="cursor-pointer text-[#FBB040]">
                        <svg
                          className="fill-current"
                          width="15"
                          height="16"
                          viewBox="0 0 15 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                            fill=""
                          />
                        </svg>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-white shadow-1 p-4 sm:p-6">
                  <div className="mb-5">
                    <label htmlFor="comments" className="block mb-2.5">
                      Comments
                    </label>

                    <textarea
                      name="comments"
                      id="comments"
                      rows={5}
                      placeholder="Your comments"
                      className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full p-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                    ></textarea>

                    <span className="flex items-center justify-between mt-2.5">
                      <span className="text-custom-sm text-dark-4">
                        Maximum
                      </span>
                      <span className="text-custom-sm text-dark-4">
                        0/250
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-col lg:flex-row gap-5 sm:gap-7.5 mb-5.5">
                    <div>
                      <label htmlFor="name" className="block mb-2.5">
                        Name
                      </label>

                      <input
                        type="text"
                        name="name"
                        id="name"
                        placeholder="Your name"
                        className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block mb-2.5">
                        Email
                      </label>

                      <input
                        type="email"
                        name="email"
                        id="email"
                        placeholder="Your email"
                        className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex font-medium text-white bg-blue py-3 px-7 rounded-md ease-out duration-200 hover:bg-blue-dark"
                  >
                    Submit Reviews
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductDescriptionTabs

