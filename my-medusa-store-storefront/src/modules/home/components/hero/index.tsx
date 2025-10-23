import React from "react"
import HeroCarousel from "./hero-carousel"
import HeroFeature from "./hero-feature"
import Image from "next/image"

const Hero = () => {
  return (
    <section className="overflow-hidden pb-10 lg:pb-12.5 xl:pb-15 pt-57.5 sm:pt-45 lg:pt-30 xl:pt-51.5 bg-[#E5EAF4] relative z-[1]">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap gap-5">
          <div className="xl:max-w-[757px] w-full">
            <div className="relative z-1 rounded-[10px] bg-white overflow-hidden">
              {/* bg shapes */}
              <Image
                src="/images/hero/hero-bg.png"
                alt="hero bg shapes"
                className="absolute right-0 bottom-0 -z-1"
                width={534}
                height={520}
              />

              <HeroCarousel />
            </div>
          </div>

          <div className="xl:max-w-[393px] w-full">
            <div className="flex flex-col sm:flex-row xl:flex-col gap-5 h-full">
              <div className="w-full relative rounded-[10px] bg-white p-4 sm:p-7.5 flex-1">
                <div className="flex items-center justify-between h-full gap-4">
                  <div className="flex flex-col justify-between h-full">
                    <h2 className="max-w-[153px] font-semibold text-dark text-xl">
                      <a href="/store">PCT & Anti-Estrogens</a>
                    </h2>

                    <div>
                      <p className="font-medium text-dark-4 text-custom-sm mb-1.5">
                        essential support
                      </p>
                      <span className="flex items-center gap-3">
                        <span className="font-medium text-heading-5 text-red">
                          $89
                        </span>
                        <span className="font-medium text-2xl text-dark-4 line-through">
                          $129
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <Image
                      src="/images/hero/hero-steroid-pct.png"
                      alt="PCT Products"
                      width={123}
                      height={161}
                    />
                  </div>
                </div>
              </div>
              <div className="w-full relative rounded-[10px] bg-white p-4 sm:p-7.5 flex-1">
                <div className="flex items-center justify-between h-full gap-4">
                  <div className="flex flex-col justify-between h-full">
                    <h2 className="max-w-[153px] font-semibold text-dark text-xl">
                      <a href="/store">Fat Burners & HGH</a>
                    </h2>

                    <div>
                      <p className="font-medium text-dark-4 text-custom-sm mb-1.5">
                        advanced cutting
                      </p>
                      <span className="flex items-center gap-3">
                        <span className="font-medium text-heading-5 text-red">
                          $149
                        </span>
                        <span className="font-medium text-2xl text-dark-4 line-through">
                          $199
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <Image
                      src="/images/hero/hero-steroid-fat.png"
                      alt="Fat Burners"
                      width={123}
                      height={161}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero features */}
      <HeroFeature />
    </section>
  )
}

export default Hero
