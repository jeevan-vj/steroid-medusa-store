# Product Import Script Guide

This guide explains how to import products from external sources (like steroidsdepot.co.nz) into your Medusa backend.

## Overview

The import script (`src/scripts/import-product.ts`) scrapes product information from a given URL and creates the product in your Medusa store with all relevant data including:

- Product name and description
- Pricing (with currency conversion)
- Product images (downloaded locally)
- Product categories
- Product metadata (specifications, manufacturer, etc.)

## Prerequisites

1. Make sure you have run the seed script first to set up the basic store structure:
   ```bash
   npm run seed
   ```

2. Install the required dependencies:
   ```bash
   npm install
   ```

## How to Use

### Method 1: Using Environment Variable

Set the `PRODUCT_URL` environment variable and run the script:

```bash
PRODUCT_URL="https://steroidsdepot.co.nz/product/tren/" npm run import-product
```

### Method 2: Default URL

If no URL is provided, the script will use the default URL (Tren product):

```bash
npm run import-product
```

## What the Script Does

1. **Scrapes Product Data**: Extracts product information from the provided URL including:
   - Product name
   - Price
   - Description
   - Category
   - Product specifications (dosage, form, manufacturer, etc.)
   - Product images

2. **Downloads Images**: Downloads the product image and saves it to `public/images/products/`

3. **Converts Prices**: Converts NZD prices to EUR and USD (using approximate conversion rates)

4. **Creates Category**: Creates the product category if it doesn't exist

5. **Creates Product**: Creates the product in Medusa with:
   - All scraped data
   - A single variant (can be extended for multiple variants)
   - Proper metadata
   - Links to default sales channel

## Price Conversion

The script uses approximate conversion rates:
- **NZD to USD**: 0.6
- **NZD to EUR**: 0.55

You should update these rates in the `convertPrice` function in `src/scripts/import-product.ts` for production use or integrate with a real-time currency conversion API.

## Customizing the Script

### For Different Websites

If you want to scrape from different websites, you'll need to modify the `scrapeProduct` function to match the HTML structure of the target website:

```typescript
// Example: Update selectors for different site structure
const name = $("h1.different-product-title").text().trim();
const price = $("span.different-price-class").text().trim();
```

### Adding Product Variants

To add multiple variants (sizes, colors, etc.), modify the product creation section:

```typescript
variants: [
  {
    title: "100mg",
    sku: "TREN-100",
    options: { Dosage: "100mg" },
    prices: [/* ... */]
  },
  {
    title: "200mg",
    sku: "TREN-200",
    options: { Dosage: "200mg" },
    prices: [/* ... */]
  }
]
```

### Updating Conversion Rates

Edit the `convertPrice` function in `import-product.ts`:

```typescript
function convertPrice(nzdPrice: number) {
  return {
    nzd: Math.round(nzdPrice * 100),
    usd: Math.round(nzdPrice * 0.62 * 100), // Updated rate
    eur: Math.round(nzdPrice * 0.57 * 100), // Updated rate
  };
}
```

## Example Output

When you run the script successfully, you should see output like:

```
info:    Starting product import from: https://steroidsdepot.co.nz/product/tren/
info:    Scraping product data...
info:    Scraped product: Tren (Trenbolone Acetate 100)
info:    Downloading product image...
info:    Image saved to: /images/products/tren-trenbolone-acetate-100.webp
info:    Creating product category...
info:    Category created/found: Injectable Steroids
info:    Creating product in Medusa...
info:    Product created successfully: Tren (Trenbolone Acetate 100) (ID: prod_...)
info:    Product handle: tren-trenbolone-acetate-100
info:    Price: EUR 52.80 / USD 57.60
```

## Troubleshooting

### Error: "Default Sales Channel not found"

Run the seed script first:
```bash
npm run seed
```

### Error: "Cannot find module 'axios' or 'cheerio'"

Install dependencies:
```bash
npm install
```

### Image Download Fails

If image download fails, the script will fall back to using the original image URL. Check:
- Network connectivity
- Image URL accessibility
- File system permissions for `public/images/products/` directory

## Batch Importing ALL Products

### Import All Products from Steroidsdepot.co.nz

To import all ~255 products from the entire store:

```bash
npm run import-all-products
```

This will:
1. Automatically discover all product URLs from all shop pages
2. Import each product one by one
3. Apply rate limiting (1 second between imports)
4. Create categories automatically
5. Download all product images
6. Save a detailed import report to `import-results.json`

**Estimated time:** ~5-10 minutes for 255 products

**What to expect:**
```
info: Starting batch product import from steroidsdepot.co.nz
info: Discovering all product URLs...
info: Found 255 products to import
info: [1/255] Importing: https://steroidsdepot.co.nz/product/tren/
info: [1/255] ✓ Success: Tren (Trenbolone Acetate 100)
info: [2/255] Importing: https://steroidsdepot.co.nz/product/anavar-nz/
info: [2/255] ✓ Success: Anavar NZ
...
info: ============================================================
info: BATCH IMPORT COMPLETE
info: ============================================================
info: Total products processed: 255
info: Successful imports: 250
info: Failed imports: 5
info: Duration: 312.45 seconds
info: ============================================================
```

### Import Report

After completion, check `import-results.json` for a detailed report of all imports including:
- Successfully imported products with their IDs
- Failed imports with error messages
- Product names and URLs

## Important Notes

1. **Respect Website Terms**: Make sure you have permission to scrape the target website
2. **Rate Limiting**: Add delays between requests when importing multiple products
3. **Image Copyright**: Ensure you have the right to use the scraped images
4. **Price Accuracy**: Update currency conversion rates regularly or use an API
5. **Production Use**: This script is a starting point - enhance it with error handling, logging, and validation for production use

## Support

For issues or questions about Medusa, refer to the [Medusa documentation](https://docs.medusajs.com).
