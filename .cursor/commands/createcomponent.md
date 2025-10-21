# Component Migration Workflow: Nextmerce to Medusa Storefront

## Quick Command for Cursor

When you provide a screenshot of the nextmerce-reference site, use this workflow:

### Step 1: Identify Component
```
Based on this screenshot, identify:
1. Component name and location in /Users/jeevan.wijerathna/jeevan/projects/steroid/nextmerce-reference/src/components/
2. Associated data structures
3. Images used
4. Styling classes
```

### Step 2: Analyze Data Requirements
```
Review the component code and identify:
1. What data it needs (products, categories, collections, etc.)
2. Data structure from nextmerce
3. How to map it to Medusa API responses
```

### Step 3: Extract & Copy Assets
```
1. Copy all images from nextmerce-reference/public/images/ to my-medusa-store-storefront/public/images/
2. Note all icon SVGs, product images, background images
3. Check for any custom fonts or assets
```

### Step 4: Create Component
```
1. Create component in my-medusa-store-storefront/src/modules/ (matching structure)
2. Replace static data with Medusa API calls
3. Use existing Medusa data fetching patterns from lib/data/
4. Maintain exact same UI/styling from reference
```

### Step 5: Adapt Tailwind Classes
```
1. Verify all Tailwind classes are available in my-medusa-store-storefront/tailwind.config.js
2. Add any missing colors, spacing, or font sizes
3. Ensure responsive breakpoints match
```

### Step 6: Update Medusa Data (if needed)
```
If component needs data not in Medusa:
1. Update seed script at my-medusa-store/src/scripts/seed.ts
2. Add necessary metadata to products/collections
3. Create custom fields if needed
4. Re-run seed: cd my-medusa-store && npm run seed
```

### Step 7: Test & Verify
```
1. Build frontend: cd my-medusa-store-storefront && npm run build
2. Check for linter errors
3. Verify images load correctly
4. Test responsive behavior
5. Compare with reference screenshot
```

---

## Full Automated Prompt

Copy and paste this to Cursor when sharing a screenshot:

```
I'm attaching a screenshot from the nextmerce-reference app. Please:

1. IDENTIFY the component:
   - Find it in /Users/jeevan.wijerathna/jeevan/projects/steroid/nextmerce-reference/src/components/
   - Read all related component files
   - Check for data files (like categoryData.ts, testimonialsData.ts, etc.)

2. COPY IMAGES:
   - Copy all images used by this component from nextmerce-reference/public/images/ 
   - To: my-medusa-store-storefront/public/images/
   - Maintain folder structure

3. ANALYZE DATA:
   - Check what data the component uses
   - Find equivalent Medusa API endpoints
   - Look at existing data fetching patterns in my-medusa-store-storefront/src/lib/data/

4. CREATE COMPONENT:
   - Create component in appropriate location in my-medusa-store-storefront/src/modules/
   - Use Medusa data instead of static data
   - For products: Use lib/data/products.ts patterns
   - For categories: Use lib/data/categories.ts patterns
   - For collections: Use lib/data/collections.ts patterns
   - Keep exact same styling and layout

5. UPDATE STYLES:
   - Add any CSS to my-medusa-store-storefront/src/styles/globals.css
   - Check tailwind.config.js for missing utilities
   - Add hero carousel styles if using Swiper

6. SEED DATA (if needed):
   - If Medusa doesn't have required data, update my-medusa-store/src/scripts/seed.ts
   - Add metadata fields to products/collections
   - Note what needs to be run: cd my-medusa-store && npm run seed

7. INTEGRATE:
   - Add component to the appropriate page
   - Import and use with Medusa data props
   - Ensure it matches the reference exactly

8. TEST:
   - Build the app to verify no errors
   - Check linter
   - Verify all images load
   - Compare final result with screenshot

Frontend runs at: http://localhost:8000/dk
Backend runs at: http://localhost:9000

Make sure everything works exactly like in the reference screenshot!
```

---

## Key Medusa Data Patterns

### Products
```typescript
// Fetch products
const products = await listProducts({
  limit: 8,
  region_id: region.id,
  fields: "*variants.calculated_price,+metadata",
})

// Product structure
{
  id: string
  title: string
  description: string
  thumbnail: string
  variants: ProductVariant[]
  metadata: Record<string, any>
}
```

### Categories
```typescript
// Fetch categories
const categories = await listCategories({
  fields: "*category_children, *products, *parent_category",
  limit: 6,
})

// Category structure
{
  id: string
  name: string
  handle: string
  category_children: Category[]
  products: Product[]
}
```

### Collections
```typescript
// Fetch collections
const collections = await listCollections({
  fields: "id, handle, title",
})

// Collection structure
{
  id: string
  title: string
  handle: string
  products: Product[]
}
```

### Regions
```typescript
// Get region by country code
const region = await getRegion(countryCode)

// Region structure
{
  id: string
  currency_code: string
  countries: Country[]
}
```

---

## Common Component Locations

### Nextmerce Reference
- Hero: `/nextmerce-reference/src/components/Home/Hero/`
- Categories: `/nextmerce-reference/src/components/Home/Categories/`
- Best Sellers: `/nextmerce-reference/src/components/Home/BestSeller/`
- New Arrivals: `/nextmerce-reference/src/components/Home/NewArrivals/`
- Products: `/nextmerce-reference/src/components/Shop/`
- Product Details: `/nextmerce-reference/src/components/ShopDetails/`
- Cart: `/nextmerce-reference/src/components/Cart/`
- Checkout: `/nextmerce-reference/src/components/Checkout/`

### Medusa Storefront
- Hero: `/my-medusa-store-storefront/src/modules/home/components/hero/`
- Categories: `/my-medusa-store-storefront/src/modules/home/components/categories/`
- Products: `/my-medusa-store-storefront/src/modules/products/`
- Cart: `/my-medusa-store-storefront/src/modules/cart/`
- Checkout: `/my-medusa-store-storefront/src/modules/checkout/`

---

## Example: Hero Component Migration (Completed)

✅ **What we did:**
1. Identified Hero component in nextmerce-reference/src/components/Home/Hero/
2. Copied images: hero-01.png, hero-02.png, hero-03.png, hero-bg.png, icon-01 to icon-04.svg
3. Created HeroCarousel, HeroFeature, and Hero index
4. Used Swiper for carousel with autoplay
5. Added custom CSS for pagination bullets
6. Maintained exact layout: left carousel + right 2 cards
7. Added hero features section with 4 icons
8. Fixed equal heights for carousel and cards

**Files Created:**
- `/my-medusa-store-storefront/src/modules/home/components/hero/index.tsx`
- `/my-medusa-store-storefront/src/modules/home/components/hero/hero-carousel.tsx`
- `/my-medusa-store-storefront/src/modules/home/components/hero/hero-feature.tsx`
- Updated: `/my-medusa-store-storefront/src/styles/globals.css` (hero-carousel styles)

---

## Checklist Template

When migrating a component, use this checklist:

- [ ] Component identified in reference
- [ ] All related files read
- [ ] Images copied to public/images/
- [ ] Data requirements analyzed
- [ ] Medusa API endpoints identified
- [ ] Component created in correct location
- [ ] Static data replaced with Medusa data
- [ ] Styling preserved exactly
- [ ] CSS/Tailwind classes verified
- [ ] Responsive behavior maintained
- [ ] Linter errors checked
- [ ] Build successful
- [ ] Visual comparison with reference
- [ ] Component integrated into page
- [ ] Tested on http://localhost:8000/dk

---

## Tips for Success

1. **Always preserve exact styling** - Don't improvise, match the reference pixel-perfect
2. **Use existing Medusa patterns** - Look at how other components fetch data
3. **Batch image copies** - Use cp commands to copy all images at once
4. **Check tailwind.config** - Ensure all custom colors/spacing exist
5. **Test responsive** - Reference uses sm/lg/xl breakpoints
6. **Maintain structure** - Keep component organization similar to reference
7. **Add metadata when needed** - Use product.metadata for custom fields
8. **Document changes** - Note what was adapted from reference

---

## Quick Reference Commands

```bash
# Copy images
cp -r /Users/jeevan.wijerathna/jeevan/projects/steroid/nextmerce-reference/public/images/[folder] /Users/jeevan.wijerathna/jeevan/projects/steroid/my-medusa-store-storefront/public/images/

# Build frontend
cd /Users/jeevan.wijerathna/jeevan/projects/steroid/my-medusa-store-storefront && npm run build

# Run frontend dev
cd /Users/jeevan.wijerathna/jeevan/projects/steroid/my-medusa-store-storefront && npm run dev

# Seed Medusa data
cd /Users/jeevan.wijerathna/jeevan/projects/steroid/my-medusa-store && npm run seed

# Check linter
cd /Users/jeevan.wijerathna/jeevan/projects/steroid/my-medusa-store-storefront && npm run lint
```

