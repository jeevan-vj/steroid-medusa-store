/**
 * Generate a blur data URL for image placeholders
 * This creates a tiny 1x1 pixel image encoded as base64
 */
export const generateBlurDataURL = (width = 1, height = 1): string => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  
  // Create a simple gray gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, '#f3f4f6')
  gradient.addColorStop(1, '#e5e7eb')
  
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  
  return canvas.toDataURL('image/jpeg', 0.1)
}

/**
 * Pre-generated blur data URL for common use cases
 * This is a 1x1 pixel gray image encoded as base64
 */
export const BLUR_DATA_URL = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="

/**
 * Common image loading configurations
 */
export const IMAGE_LOADING_CONFIG = {
  // For above-the-fold images (hero, first product images)
  eager: {
    loading: 'eager' as const,
    priority: true,
    placeholder: 'blur' as const,
    blurDataURL: BLUR_DATA_URL,
  },
  // For below-the-fold images (product thumbnails, gallery images)
  lazy: {
    loading: 'lazy' as const,
    priority: false,
    placeholder: 'blur' as const,
    blurDataURL: BLUR_DATA_URL,
  },
} as const
