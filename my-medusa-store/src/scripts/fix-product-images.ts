import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import axios from "axios";
import * as path from "path";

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
    console.error("Error downloading/uploading image:", error);
    return null;
  }
}

/**
 * Fix images for all existing products
 */
export default async function fixProductImages({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);
  const fileModuleService = container.resolve(Modules.FILE);

  logger.info("Starting to fix product images...");

  try {
    // Get all products
    const products = await productModuleService.listProducts({}, { relations: ["images"] });
    logger.info(`Found ${products.length} products to process`);

    let fixed = 0;
    let skipped = 0;
    let failed = 0;

    for (const product of products) {
      logger.info(`Processing: ${product.title}`);

      // Check if product has images
      if (!product.images || product.images.length === 0) {
        logger.warn(`  No images found for ${product.title}`);
        skipped++;
        continue;
      }

      // Check if the first image URL is broken (starts with / or is a relative path)
      const firstImage = product.images[0];
      if (!firstImage.url.startsWith("http")) {
        logger.info(`  Fixing broken image: ${firstImage.url}`);

        // Check if there's a source_url in metadata
        const sourceUrl = product.metadata?.source_url as string;
        if (!sourceUrl) {
          logger.warn(`  No source_url in metadata, skipping`);
          skipped++;
          continue;
        }

        try {
          // Scrape the original product page to get the image URL
          const response = await axios.get(sourceUrl);
          const cheerio = require("cheerio");
          const $ = cheerio.load(response.data);

          const imageUrl = $("div.woocommerce-product-gallery__image img").first().attr("src") ||
                         $("figure.woocommerce-product-gallery__wrapper img").first().attr("src") ||
                         $("meta[property='og:image']").attr("content");

          if (!imageUrl) {
            logger.warn(`  Could not find image URL for ${product.title}`);
            failed++;
            continue;
          }

          // Download and upload the image
          const newImageUrl = await downloadAndUploadImage(imageUrl, product.handle, fileModuleService);

          if (!newImageUrl) {
            logger.error(`  Failed to upload image for ${product.title}`);
            failed++;
            continue;
          }

          // Update the product with the new image URL
          await productModuleService.updateProducts(product.id, {
            images: [
              {
                id: firstImage.id,
                url: newImageUrl,
              },
              ...product.images.slice(1).map((img) => ({ id: img.id, url: img.url })),
            ],
          });

          logger.info(`  ✓ Fixed image for ${product.title}: ${newImageUrl}`);
          fixed++;
        } catch (error) {
          logger.error(`  Error fixing image for ${product.title}: ${error.message}`);
          failed++;
        }
      } else {
        logger.info(`  Image already valid: ${firstImage.url}`);
        skipped++;
      }
    }

    // Summary
    logger.info("\n" + "=".repeat(60));
    logger.info("IMAGE FIX COMPLETE");
    logger.info("=".repeat(60));
    logger.info(`Total products: ${products.length}`);
    logger.info(`Fixed: ${fixed}`);
    logger.info(`Skipped: ${skipped}`);
    logger.info(`Failed: ${failed}`);
    logger.info("=".repeat(60));

    return { total: products.length, fixed, skipped, failed };
  } catch (error) {
    logger.error("Error fixing images:", error);
    throw error;
  }
}
