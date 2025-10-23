# Currency Setup Guide - NZD as Default with EUR and USD Support

This guide explains how to configure your Medusa store with NZD as the default currency while supporting EUR and USD.

## Current Configuration

Your Medusa store is now configured with:
- **NZD (New Zealand Dollar)** - Default currency
- **EUR (Euro)** - Supported currency  
- **USD (US Dollar)** - Supported currency

## Files Updated

### 1. Seed Script (`src/scripts/seed.ts`)
- Already configured with NZD as default currency
- Creates regions for New Zealand (NZD) and Europe (EUR)
- Sets up proper currency support in the store

### 2. Product Import Scripts
Updated the following scripts to include NZD pricing:
- `src/scripts/import-product.ts`
- `src/scripts/batch-import-products.ts` 
- `src/scripts/test-import-products.ts`

### 3. New Currency Management Script
Created `src/scripts/update-store-currencies.ts` for managing currencies.

## How to Use

### 1. Run the Seed Script
To set up your store with the correct currency configuration:

```bash
cd my-medusa-store
npm run seed
```

### 2. Update Store Currencies (if needed)
If you need to update currencies after initial setup:

```bash
npm run medusa exec src/scripts/update-store-currencies.ts
```

### 3. Import Products with Multi-Currency Pricing
All product import scripts now automatically include NZD, EUR, and USD pricing:

```bash
# Single product import
npm run medusa exec src/scripts/import-product.ts

# Batch product import  
npm run medusa exec src/scripts/batch-import-products.ts

# Test import
npm run medusa exec src/scripts/test-import-products.ts
```

## Currency Conversion

The `convertPrice` function in the import scripts handles currency conversion:
- Takes NZD price as input
- Converts to EUR and USD using approximate rates
- You should use real-time exchange rates in production

Current conversion rates (approximate):
- NZD to USD: 0.6
- NZD to EUR: 0.55

## Store Configuration

Your store is configured with:
- **Default Currency**: NZD
- **Supported Currencies**: NZD, EUR, USD
- **Regions**: 
  - New Zealand (NZD)
  - Europe (EUR)
- **Stock Locations**: New Zealand and European warehouses

## Admin Panel

In the Medusa admin panel, you can:
1. View and manage currencies in Settings > Currencies
2. Set prices for products in multiple currencies
3. Configure regions and their associated currencies

## Frontend Integration

The storefront will automatically:
- Display prices in the customer's region currency
- Allow currency switching if implemented
- Handle currency conversion for checkout

## Notes

- NZD is set as the default currency for the store
- All new products will include pricing in all three currencies
- Existing products may need to be updated to include NZD pricing
- Consider implementing real-time currency conversion for production use
