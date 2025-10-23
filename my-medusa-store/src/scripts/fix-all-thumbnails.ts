import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Fix all product thumbnails by setting them to the first image URL
 */
export default async function fixAllThumbnails({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  logger.info("Fixing all product thumbnails...\n");

  try {
    // Get all products with images
    const products = await productModuleService.listProducts({}, { relations: ["images"] });

    let fixed = 0;
    let skipped = 0;
    let failed = 0;

    for (const product of products) {
      // Check if thumbnail is broken (relative path)
      const isThumbnailBroken = product.thumbnail &&
        (product.thumbnail.startsWith("/images/products/") ||
         product.thumbnail.startsWith("/images/"));

      if (!isThumbnailBroken) {
        skipped++;
        continue;
      }

      // Get the first valid image URL
      if (!product.images || product.images.length === 0) {
        logger.warn(`⚠ No images available for ${product.title}`);
        failed++;
        continue;
      }

      const firstImage = product.images[0];
      if (!firstImage.url || !firstImage.url.startsWith("http")) {
        logger.warn(`⚠ First image is also broken for ${product.title}`);
        failed++;
        continue;
      }

      // Update thumbnail to first image URL
      try {
        await productModuleService.updateProducts(product.id, {
          thumbnail: firstImage.url
        });

        logger.info(`✓ Fixed ${product.title}`);
        logger.info(`  Old: ${product.thumbnail}`);
        logger.info(`  New: ${firstImage.url}`);
        fixed++;
      } catch (error) {
        logger.error(`✗ Failed to update ${product.title}: ${error.message}`);
        failed++;
      }
    }

    // Summary
    logger.info("\n" + "=".repeat(60));
    logger.info("THUMBNAIL FIX COMPLETE");
    logger.info("=".repeat(60));
    logger.info(`Total products: ${products.length}`);
    logger.info(`Fixed: ${fixed}`);
    logger.info(`Skipped: ${skipped}`);
    logger.info(`Failed: ${failed}`);
    logger.info("=".repeat(60));

    return { fixed, skipped, failed };
  } catch (error) {
    logger.error("Error fixing thumbnails:", error);
    throw error;
  }
}
