import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createProductCategoriesWorkflow,
  createProductsWorkflow,
} from "@medusajs/medusa/core-flows";
import * as cheerio from "cheerio";
import axios from "axios";
import * as fs from "fs";
import * as path from "path";
import { promisify } from "util";
import { pipeline } from "stream";

const streamPipeline = promisify(pipeline);

interface ScrapedProduct {
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  category: string;
  metadata: {
    mainSubstance?: string;
    form?: string;
    dosage?: string;
    dosageUnit?: string;
    milliliterSize?: string;
    packType?: string;
    ean13?: string;
    reference?: string;
    manufacturer?: string;
  };
}

interface ImportResult {
  url: string;
  success: boolean;
  productId?: string;
  productName?: string;
  error?: string;
}

/**
 * Delays execution for a specified time
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Scrapes all product URLs from the shop pages
 */
async function getAllProductUrls(
  baseUrl: string = "https://steroidsdepot.co.nz/shop/",
  maxPages: number = 25
): Promise<string[]> {
  const productUrls = new Set<string>();

  for (let page = 1; page <= maxPages; page++) {
    try {
      const url = page === 1 ? baseUrl : `${baseUrl}page/${page}/`;
      console.log(`Scraping page ${page}: ${url}`);

      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; ProductImporter/1.0)",
        },
      });

      const $ = cheerio.load(response.data);

      // Find all product links
      $('a[href*="/product/"]').each((_, element) => {
        const href = $(element).attr("href");
        if (href && href.includes("/product/") && !href.includes("/product-category/")) {
          // Normalize URL
          const cleanUrl = href.split("?")[0].split("#")[0];
          if (cleanUrl.endsWith("/")) {
            productUrls.add(cleanUrl);
          } else {
            productUrls.add(cleanUrl + "/");
          }
        }
      });

      // Check if there are more pages
      const hasNextPage = $('a.next').length > 0;
      if (!hasNextPage) {
        console.log(`No more pages found. Stopping at page ${page}`);
        break;
      }

      // Rate limiting - wait 500ms between page scrapes
      await delay(500);
    } catch (error) {
      console.error(`Error scraping page ${page}:`, error.message);
      // Continue with next page
    }
  }

  return Array.from(productUrls);
}

/**
 * Scrapes product information from a given URL
 */
async function scrapeProduct(url: string): Promise<ScrapedProduct> {
  const response = await axios.get(url, {
    timeout: 15000,
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; ProductImporter/1.0)",
    },
  });

  const $ = cheerio.load(response.data);

  // Extract product information
  const name = $("h1.product_title").text().trim() ||
               $("h1.entry-title").text().trim() ||
               $("meta[property='og:title']").attr("content") ||
               "Unknown Product";

  const priceText = $("p.price .amount").first().text().trim() ||
                   $("span.price .amount").first().text().trim() ||
                   $("bdi").first().text().trim();
  const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;

  const description = $("div.woocommerce-product-details__short-description").text().trim() ||
                     $("div.product-short-description").text().trim() ||
                     $("meta[property='og:description']").attr("content") ||
                     "";

  const imageUrl = $("div.woocommerce-product-gallery__image img").first().attr("src") ||
                   $("figure.woocommerce-product-gallery__wrapper img").first().attr("src") ||
                   $("meta[property='og:image']").attr("content") || "";

  const category = $("span.posted_in a").first().text().trim() ||
                  $("nav.woocommerce-breadcrumb a").last().text().trim() ||
                  "Uncategorized";

  // Extract specifications from table
  const metadata: ScrapedProduct["metadata"] = {};
  $("table.woocommerce-product-attributes tr, table.shop_attributes tr").each((_, row) => {
    const label = $(row).find("th").text().trim();
    const value = $(row).find("td").text().trim();

    if (label && value) {
      const labelLower = label.toLowerCase();
      if (labelLower.includes("substance")) {
        metadata.mainSubstance = value;
      } else if (labelLower === "form") {
        metadata.form = value;
      } else if (labelLower === "dosage") {
        metadata.dosage = value;
      } else if (labelLower.includes("dosage unit")) {
        metadata.dosageUnit = value;
      } else if (labelLower.includes("milliliter")) {
        metadata.milliliterSize = value;
      } else if (labelLower.includes("pack")) {
        metadata.packType = value;
      } else if (labelLower === "ean13") {
        metadata.ean13 = value;
      } else if (labelLower === "reference") {
        metadata.reference = value;
      }
    }
  });

  // Try to get manufacturer
  const manufacturer = $("a[href*='manufacturer']").first().text().trim() ||
                      $("span.manufacturer").text().trim();
  if (manufacturer) {
    metadata.manufacturer = manufacturer;
  }

  return {
    name,
    price,
    description,
    imageUrl,
    category,
    metadata,
  };
}

/**
 * Downloads an image from URL and uploads it to Medusa's file service
 */
async function downloadAndUploadImage(
  imageUrl: string,
  productHandle: string,
  fileModuleService: any
): Promise<string> {
  try {
    // Download image to buffer
    const response = await axios({
      method: "GET",
      url: imageUrl,
      responseType: "arraybuffer",
      timeout: 15000,
    });

    const imageExtension = path.extname(new URL(imageUrl).pathname) || ".jpg";
    const fileName = `${productHandle}${imageExtension}`;

    // Determine content type
    const contentType = response.headers["content-type"] || "image/jpeg";

    // Upload to Medusa's file service using createFiles
    const uploadResult = await fileModuleService.createFiles({
      filename: fileName,
      mimeType: contentType,
      content: Buffer.from(response.data).toString('base64'),
      access: "public", // Make images publicly accessible
    });

    // Return the uploaded file URL
    return uploadResult.url;
  } catch (error) {
    console.error("Error downloading/uploading image:", error.message);
    // Return original URL if upload fails
    return imageUrl;
  }
}

/**
 * Converts NZD price to other currencies
 */
function convertPrice(nzdPrice: number) {
  return {
    nzd: Math.round(nzdPrice * 100),
    usd: Math.round(nzdPrice * 0.6 * 100),
    eur: Math.round(nzdPrice * 0.55 * 100),
  };
}

/**
 * Creates a URL-friendly handle from product name
 */
function createHandle(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .substring(0, 100); // Limit length
}

/**
 * Imports a single product
 */
async function importSingleProduct(
  url: string,
  container: any,
  categoryCache: Map<string, any>,
  defaultSalesChannel: any,
  shippingProfile: any,
  fileModuleService: any,
  logger: any
): Promise<ImportResult> {
  try {
    // Scrape product data
    const scrapedProduct = await scrapeProduct(url);

    if (!scrapedProduct.name || scrapedProduct.name === "Unknown Product") {
      return {
        url,
        success: false,
        error: "Could not extract product name",
      };
    }

    const productHandle = createHandle(scrapedProduct.name);

    // Download and upload product image
    const imageUrl = scrapedProduct.imageUrl
      ? await downloadAndUploadImage(scrapedProduct.imageUrl, productHandle, fileModuleService)
      : "";

    // Get or create category
    const categoryHandle = createHandle(scrapedProduct.category);
    let category = categoryCache.get(categoryHandle);

    if (!category) {
      // First try to find existing category
      const productCategoryModule = container.resolve(Modules.PRODUCT);
      const existingCategories = await productCategoryModule.listProductCategories({
        handle: categoryHandle,
      });

      if (existingCategories.length > 0) {
        category = existingCategories[0];
      } else {
        // Create new category if it doesn't exist
        const { result: categoryResult } = await createProductCategoriesWorkflow(
          container
        ).run({
          input: {
            product_categories: [
              {
                name: scrapedProduct.category,
                handle: categoryHandle,
                is_active: true,
              },
            ],
          },
        });
        category = categoryResult[0];
      }
      categoryCache.set(categoryHandle, category);
    }

    // Convert prices
    const prices = convertPrice(scrapedProduct.price);

    // Create product with options and variants
    const { result: productResult } = await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: scrapedProduct.name,
            category_ids: [category.id],
            description: scrapedProduct.description,
            handle: productHandle,
            weight: 100,
            status: ProductStatus.PUBLISHED,
            shipping_profile_id: shippingProfile.id,
            images: imageUrl
              ? [{ url: imageUrl }]
              : [],
            metadata: {
              ...scrapedProduct.metadata,
              source_url: url,
              imported_at: new Date().toISOString(),
              rating: 5, // Default rating, can be scraped from source later
              review_count: 32, // Default review count to avoid hydration issues
            },
            // Define options for the product
            options: [
              {
                title: "Default Option",
                values: ["Default"],
              },
            ],
            variants: [
              {
                title: "Default",
                sku: scrapedProduct.metadata.reference || productHandle.toUpperCase().substring(0, 30),
                manage_inventory: true,
                options: {
                  "Default Option": "Default",
                },
                prices: [
                  {
                    amount: prices.nzd,
                    currency_code: "nzd",
                  },
                  {
                    amount: prices.eur,
                    currency_code: "eur",
                  },
                  {
                    amount: prices.usd,
                    currency_code: "usd",
                  },
                ],
              },
            ],
            sales_channels: [
              {
                id: defaultSalesChannel.id,
              },
            ],
          },
        ],
      },
    });

    const product = productResult[0];

    return {
      url,
      success: true,
      productId: product.id,
      productName: product.title,
    };
  } catch (error) {
    return {
      url,
      success: false,
      error: error.message,
    };
  }
}

/**
 * Main batch import function
 */
export default async function batchImportProducts({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const fileModuleService = container.resolve(Modules.FILE);

  const startTime = Date.now();
  const results: ImportResult[] = [];
  const categoryCache = new Map<string, any>();

  logger.info("Starting batch product import from steroidsdepot.co.nz");

  try {
    // Get default sales channel
    const defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
      name: "Default Sales Channel",
    });

    if (!defaultSalesChannel.length) {
      throw new Error("Default Sales Channel not found. Please run seed script first.");
    }

    // Get default shipping profile
    const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
      type: "default",
    });

    if (!shippingProfiles.length) {
      throw new Error("Default Shipping Profile not found. Please run seed script first.");
    }

    const shippingProfile = shippingProfiles[0];

    // Step 1: Get all product URLs
    logger.info("Discovering all product URLs...");
    const productUrls = await getAllProductUrls();
    logger.info(`Found ${productUrls.length} products to import`);

    // Step 2: Import each product
    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < productUrls.length; i++) {
      const url = productUrls[i];
      const progress = `[${i + 1}/${productUrls.length}]`;

      logger.info(`${progress} Importing: ${url}`);

      const result = await importSingleProduct(
        url,
        container,
        categoryCache,
        defaultSalesChannel[0],
        shippingProfile,
        fileModuleService,
        logger
      );

      results.push(result);

      if (result.success) {
        successCount++;
        logger.info(`${progress} ✓ Success: ${result.productName}`);
      } else {
        failureCount++;
        logger.error(`${progress} ✗ Failed: ${result.error}`);
      }

      // Rate limiting - wait 1 second between imports
      if (i < productUrls.length - 1) {
        await delay(1000);
      }
    }

    // Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.info("\n" + "=".repeat(60));
    logger.info("BATCH IMPORT COMPLETE");
    logger.info("=".repeat(60));
    logger.info(`Total products processed: ${productUrls.length}`);
    logger.info(`Successful imports: ${successCount}`);
    logger.info(`Failed imports: ${failureCount}`);
    logger.info(`Duration: ${duration} seconds`);
    logger.info("=".repeat(60));

    // Save detailed results to file
    const resultsPath = path.join(process.cwd(), "import-results.json");
    fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
    logger.info(`Detailed results saved to: ${resultsPath}`);

    return results;
  } catch (error) {
    logger.error("Batch import failed:", error);
    throw error;
  }
}
