import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Remove broken images from all products
 */
export default async function removeBrokenImages({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  logger.info("Starting to remove broken images from products...");

  try {
    // Get all products with their images
    const products = await productModuleService.listProducts({}, { relations: ["images"] });
    logger.info(`Found ${products.length} products to check`);

    let cleaned = 0;
    let skipped = 0;

    for (const product of products) {
      // Check if product has images
      if (!product.images || product.images.length === 0) {
        skipped++;
        continue;
      }

      // Find broken images (relative paths that don't start with http)
      const brokenImages = product.images.filter(img => !img.url.startsWith("http"));

      if (brokenImages.length > 0) {
        logger.info(`Processing: ${product.title}`);
        logger.info(`  Found ${brokenImages.length} broken image(s)`);

        // Get only the valid images
        const validImages = product.images.filter(img => img.url.startsWith("http"));

        if (validImages.length > 0) {
          // Update product with only valid images
          await productModuleService.updateProducts(product.id, {
            images: validImages.map((img) => ({ id: img.id, url: img.url })),
          });
          logger.info(`  ✓ Removed ${brokenImages.length} broken image(s), kept ${validImages.length} valid image(s)`);
        } else {
          // Remove all images if none are valid
          await productModuleService.updateProducts(product.id, {
            images: [],
          });
          logger.info(`  ✓ Removed all ${brokenImages.length} broken image(s) (no valid images found)`);
        }

        cleaned++;
      } else {
        skipped++;
      }
    }

    // Summary
    logger.info("\n" + "=".repeat(60));
    logger.info("BROKEN IMAGE REMOVAL COMPLETE");
    logger.info("=".repeat(60));
    logger.info(`Total products: ${products.length}`);
    logger.info(`Products cleaned: ${cleaned}`);
    logger.info(`Products skipped: ${skipped}`);
    logger.info("=".repeat(60));

    return { total: products.length, cleaned, skipped };
  } catch (error) {
    logger.error("Error removing broken images:", error);
    throw error;
  }
}
