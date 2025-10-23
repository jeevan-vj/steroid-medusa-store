# Fixing Currency Conflicts in Medusa

## The Error
```
Price preference with attribute: currency_code, value: eur, already exists.
```

This error occurs when you try to change the default currency in the Medusa admin panel, but there are already existing price preferences for the EUR currency in your system.

## Root Cause
The error happens because:
1. You've imported products with EUR pricing
2. Medusa has created price preferences for EUR currency
3. When you try to change the default currency, it conflicts with existing preferences

## Solution

### Step 1: Run the Currency Fix Script
```bash
cd my-medusa-store
npm run medusa exec src/scripts/fix-currency-conflicts.ts
```

This script will:
- Update your store currencies properly
- Set NZD as the default currency
- Keep EUR and USD as supported currencies
- Show you existing price preferences

### Step 2: Alternative Manual Fix

If the script doesn't work, you can manually fix this:

#### Option A: Reset Store Currencies
1. Go to your Medusa admin panel
2. Navigate to Settings > Currencies
3. Remove all existing currency configurations
4. Add currencies in this order:
   - NZD (set as default)
   - EUR (not default)
   - USD (not default)

#### Option B: Database Reset (if needed)
If you have conflicts in the database:

```bash
# Reset the database (WARNING: This will delete all data)
npm run medusa db:reset

# Then run the seed script
npm run seed
```

### Step 3: Verify the Fix

After running the fix script, verify your configuration:

1. **Check Store Currencies**: Go to Settings > Currencies in admin panel
2. **Verify Default Currency**: NZD should be marked as default
3. **Check Product Pricing**: Products should show NZD as the primary currency

## Prevention

To avoid this error in the future:

1. **Always set currencies through scripts** rather than the admin panel
2. **Use the provided currency management scripts** for changes
3. **Don't manually change default currencies** in the admin panel if you have existing products

## Scripts Available

- `src/scripts/update-store-currencies.ts` - Update store currencies
- `src/scripts/fix-currency-conflicts.ts` - Fix currency conflicts
- `src/scripts/seed.ts` - Initial setup with proper currencies

## Best Practices

1. **Set currencies before importing products**
2. **Use scripts for currency management**
3. **Avoid manual currency changes in admin panel**
4. **Test currency changes in development first**

## Troubleshooting

If you still get errors:

1. **Check database for orphaned price preferences**
2. **Reset and re-seed the database**
3. **Contact Medusa support for complex cases**

## Next Steps

After fixing the currency conflicts:
1. Your store will have NZD as default currency
2. EUR and USD will be supported currencies
3. All new products will include multi-currency pricing
4. You can safely manage currencies through the admin panel
