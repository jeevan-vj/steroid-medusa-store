import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Find products with broken image URLs
 */
export default async function findBrokenImages({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  try {
    // Get all products with their images
    const products = await productModuleService.listProducts({}, { relations: ["images"] });

    logger.info(`Checking ${products.length} products for broken images...\n`);

    const brokenPatterns = [
      "/images/products/",
      "localhost:9000/images/products/",
    ];

    let brokenCount = 0;

    for (const product of products) {
      if (product.images && product.images.length > 0) {
        for (const img of product.images) {
          const isBroken = brokenPatterns.some(pattern => img.url.includes(pattern));
          if (isBroken) {
            logger.info(`✗ BROKEN - ${product.title}:`);
            logger.info(`  URL: ${img.url}`);
            logger.info(`  Product ID: ${product.id}`);
            logger.info(`  Handle: ${product.handle}`);
            logger.info(`  Source URL: ${product.metadata?.source_url || "N/A"}`);
            logger.info("");
            brokenCount++;
            break; // Only log once per product
          }
        }
      }
    }

    logger.info("=".repeat(60));
    logger.info(`Total broken images found: ${brokenCount}`);
    logger.info("=".repeat(60));

    return brokenCount;
  } catch (error) {
    logger.error("Error finding broken images:", error);
    throw error;
  }
}
