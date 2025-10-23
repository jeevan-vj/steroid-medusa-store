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

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function scrapeProduct(url: string): Promise<ScrapedProduct> {
  const response = await axios.get(url, {
    timeout: 15000,
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; ProductImporter/1.0)",
    },
  });

  const $ = cheerio.load(response.data);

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

async function downloadImage(imageUrl: string, productHandle: string): Promise<string> {
  try {
    const publicDir = path.join(process.cwd(), "public", "images", "products");

    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    const imageExtension = path.extname(new URL(imageUrl).pathname) || ".jpg";
    const fileName = `${productHandle}${imageExtension}`;
    const filePath = path.join(publicDir, fileName);

    if (fs.existsSync(filePath)) {
      return `/images/products/${fileName}`;
    }

    const response = await axios({
      method: "GET",
      url: imageUrl,
      responseType: "stream",
      timeout: 15000,
    });

    await streamPipeline(response.data, fs.createWriteStream(filePath));

    return `/images/products/${fileName}`;
  } catch (error) {
    console.error("Error downloading image:", error.message);
    return imageUrl;
  }
}

function convertPrice(nzdPrice: number) {
  return {
    nzd: Math.round(nzdPrice * 100),
    usd: Math.round(nzdPrice * 0.6 * 100),
    eur: Math.round(nzdPrice * 0.55 * 100),
  };
}

function createHandle(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .substring(0, 100);
}

async function importSingleProduct(
  url: string,
  container: any,
  categoryCache: Map<string, any>,
  defaultSalesChannel: any,
  shippingProfile: any,
  logger: any
): Promise<ImportResult> {
  try {
    const scrapedProduct = await scrapeProduct(url);

    if (!scrapedProduct.name || scrapedProduct.name === "Unknown Product") {
      return {
        url,
        success: false,
        error: "Could not extract product name",
      };
    }

    const productHandle = createHandle(scrapedProduct.name);

    const localImageUrl = scrapedProduct.imageUrl
      ? await downloadImage(scrapedProduct.imageUrl, productHandle)
      : "";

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

    const prices = convertPrice(scrapedProduct.price);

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
            images: localImageUrl
              ? [{ url: localImageUrl }]
              : [],
            metadata: {
              ...scrapedProduct.metadata,
              source_url: url,
              imported_at: new Date().toISOString(),
            },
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

export default async function testImportProducts({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);

  const startTime = Date.now();
  const results: ImportResult[] = [];
  const categoryCache = new Map<string, any>();

  // Test with only 5 products
  const testProductUrls = [
    "https://steroidsdepot.co.nz/product/tren/",
    "https://steroidsdepot.co.nz/product/anavar-nz/",
    "https://steroidsdepot.co.nz/product/clenbuterol-nz/",
    "https://steroidsdepot.co.nz/product/mass-gainer/",
    "https://steroidsdepot.co.nz/product/trenbolone-nz/",
  ];

  logger.info("Starting TEST import of 5 products from steroidsdepot.co.nz");

  try {
    const defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
      name: "Default Sales Channel",
    });

    if (!defaultSalesChannel.length) {
      throw new Error("Default Sales Channel not found. Please run seed script first.");
    }

    const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
      type: "default",
    });

    if (!shippingProfiles.length) {
      throw new Error("Default Shipping Profile not found. Please run seed script first.");
    }

    const shippingProfile = shippingProfiles[0];

    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < testProductUrls.length; i++) {
      const url = testProductUrls[i];
      const progress = `[${i + 1}/${testProductUrls.length}]`;

      logger.info(`${progress} Importing: ${url}`);

      const result = await importSingleProduct(
        url,
        container,
        categoryCache,
        defaultSalesChannel[0],
        shippingProfile,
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

      if (i < testProductUrls.length - 1) {
        await delay(1000);
      }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.info("\n" + "=".repeat(60));
    logger.info("TEST IMPORT COMPLETE");
    logger.info("=".repeat(60));
    logger.info(`Total products processed: ${testProductUrls.length}`);
    logger.info(`Successful imports: ${successCount}`);
    logger.info(`Failed imports: ${failureCount}`);
    logger.info(`Duration: ${duration} seconds`);
    logger.info("=".repeat(60));

    if (successCount === testProductUrls.length) {
      logger.info("\n✓ All test products imported successfully!");
      logger.info("You can now run 'npm run import-all-products' to import all 255 products.");
    } else {
      logger.warn("\n⚠ Some products failed to import. Please check the errors above.");
    }

    const resultsPath = path.join(process.cwd(), "test-import-results.json");
    fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
    logger.info(`\nDetailed results saved to: ${resultsPath}`);

    return results;
  } catch (error) {
    logger.error("Test import failed:", error);
    throw error;
  }
}
