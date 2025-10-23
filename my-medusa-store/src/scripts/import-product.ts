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

/**
 * Scrapes product information from a given URL
 */
async function scrapeProduct(url: string): Promise<ScrapedProduct> {
  const response = await axios.get(url);
  const $ = cheerio.load(response.data);

  // Extract product information
  const name = $("h1.product_title").text().trim() || $("meta[property='og:title']").attr("content") || "";
  const priceText = $("p.price .amount").first().text().trim() || $("span.price .amount").first().text().trim();
  const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;

  const description = $("div.woocommerce-product-details__short-description").text().trim() ||
                     $("meta[property='og:description']").attr("content") || "";

  const imageUrl = $("div.woocommerce-product-gallery__image img").first().attr("src") ||
                   $("meta[property='og:image']").attr("content") || "";

  const category = $("span.posted_in a").text().trim() || "Injectable Steroids";

  // Extract specifications from table
  const metadata: ScrapedProduct["metadata"] = {};
  $("table.woocommerce-product-attributes tr").each((_, row) => {
    const label = $(row).find("th").text().trim();
    const value = $(row).find("td").text().trim();

    if (label && value) {
      switch (label.toLowerCase()) {
        case "main substance":
          metadata.mainSubstance = value;
          break;
        case "form":
          metadata.form = value;
          break;
        case "dosage":
          metadata.dosage = value;
          break;
        case "dosage unit":
          metadata.dosageUnit = value;
          break;
        case "milliliter size":
          metadata.milliliterSize = value;
          break;
        case "pack type":
          metadata.packType = value;
          break;
        case "ean13":
          metadata.ean13 = value;
          break;
        case "reference":
          metadata.reference = value;
          break;
      }
    }
  });

  // Try to get manufacturer
  const manufacturer = $("a[href*='manufacturer']").text().trim() || "Dragon Pharma";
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
    console.error("Error downloading/uploading image:", error);
    // Return original URL if upload fails
    return imageUrl;
  }
}

/**
 * Converts NZD price to other currencies (rough conversion)
 */
function convertPrice(nzdPrice: number) {
  // Approximate conversion rates (you should use real-time rates in production)
  return {
    nzd: Math.round(nzdPrice * 100), // Convert to cents
    usd: Math.round(nzdPrice * 0.6 * 100), // NZD to USD
    eur: Math.round(nzdPrice * 0.55 * 100), // NZD to EUR
  };
}

/**
 * Creates a URL-friendly handle from product name
 */
function createHandle(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Main import function
 */
export default async function importProduct({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const fileModuleService = container.resolve(Modules.FILE);

  // Get product URL from command line arguments or use default
  const productUrl = process.env.PRODUCT_URL || "https://steroidsdepot.co.nz/product/tren/";

  logger.info(`Starting product import from: ${productUrl}`);

  try {
    // Step 1: Scrape product data
    logger.info("Scraping product data...");
    const scrapedProduct = await scrapeProduct(productUrl);
    logger.info(`Scraped product: ${scrapedProduct.name}`);

    // Step 2: Create product handle
    const productHandle = createHandle(scrapedProduct.name);

    // Step 3: Download and upload product image
    logger.info("Downloading and uploading product image...");
    const imageUrl = await downloadAndUploadImage(scrapedProduct.imageUrl, productHandle, fileModuleService);
    logger.info(`Image uploaded to: ${imageUrl}`);

    // Step 4: Get or create category
    logger.info("Getting or creating product category...");
    const categoryHandle = createHandle(scrapedProduct.category);

    // First try to find existing category
    const productCategoryModule = container.resolve(Modules.PRODUCT);
    const existingCategories = await productCategoryModule.listProductCategories({
      handle: categoryHandle,
    });

    let category;
    if (existingCategories.length > 0) {
      category = existingCategories[0];
      logger.info(`Using existing category: ${category.name}`);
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
              metadata: {
                description: `Products in ${scrapedProduct.category} category`,
              },
            },
          ],
        },
      });
      category = categoryResult[0];
      logger.info(`Category created: ${category.name}`);
    }

    // Step 5: Get default sales channel
    const defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
      name: "Default Sales Channel",
    });

    if (!defaultSalesChannel.length) {
      throw new Error("Default Sales Channel not found. Please run seed script first.");
    }

    // Step 6: Get default shipping profile
    const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
      type: "default",
    });

    if (!shippingProfiles.length) {
      throw new Error("Default Shipping Profile not found. Please run seed script first.");
    }

    const shippingProfile = shippingProfiles[0];

    // Step 7: Convert prices
    const prices = convertPrice(scrapedProduct.price);

    // Step 8: Create product in Medusa
    logger.info("Creating product in Medusa...");
    const { result: productResult } = await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: scrapedProduct.name,
            category_ids: [category.id],
            description: scrapedProduct.description,
            handle: productHandle,
            weight: 100, // Default weight in grams
            status: ProductStatus.PUBLISHED,
            shipping_profile_id: shippingProfile.id,
            images: [
              {
                url: imageUrl,
              },
            ],
            metadata: {
              ...scrapedProduct.metadata,
              source_url: productUrl,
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
                sku: `${scrapedProduct.metadata.reference || productHandle.toUpperCase()}`,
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
                id: defaultSalesChannel[0].id,
              },
            ],
          },
        ],
      },
    });

    const product = productResult[0];
    logger.info(`Product created successfully: ${product.title} (ID: ${product.id})`);
    logger.info(`Product handle: ${product.handle}`);
    logger.info(`Price: EUR ${(prices.eur / 100).toFixed(2)} / USD ${(prices.usd / 100).toFixed(2)}`);

    return product;
  } catch (error) {
    logger.error("Error importing product:", error);
    throw error;
  }
}
