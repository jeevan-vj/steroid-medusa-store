import LocalizedClientLink from "../localized-client-link"

export default function SectionHeader({
  title,
  subtitle,
  linkText,
  linkHref,
}: {
  title: string
  subtitle?: string
  linkText?: string
  linkHref?: string
}) {
  return (
    <div className="text-center mb-12.5">
      <h2 className="font-semibold text-dark text-heading-4 sm:text-heading-3 mb-3">
        {title}
      </h2>
      {subtitle && (
        <p className="text-base text-body max-w-[600px] mx-auto">{subtitle}</p>
      )}
      {linkText && linkHref && (
        <div className="mt-6">
          <LocalizedClientLink
            href={linkHref}
            className="inline-flex items-center gap-2 font-medium text-blue hover:text-blue-dark transition-colors duration-200"
          >
            {linkText}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7.5 15L12.5 10L7.5 5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </LocalizedClientLink>
        </div>
      )}
    </div>
  )
}
