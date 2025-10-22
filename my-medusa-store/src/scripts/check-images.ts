import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Check image status for all products
 */
export default async function checkImages({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  try {
    // Get first 10 products with their images
    const products = await productModuleService.listProducts(
      {},
      {
        relations: ["images"],
        take: 10
      }
    );

    logger.info("Sample of product images:\n");

    for (const product of products) {
      logger.info(`Product: ${product.title}`);
      if (product.images && product.images.length > 0) {
        product.images.forEach((img, idx) => {
          const status = img.url.startsWith("http") ? "✓ Valid" : "✗ Broken";
          logger.info(`  [${idx + 1}] ${status}: ${img.url}`);
        });
      } else {
        logger.info(`  No images`);
      }
      logger.info("");
    }

    return products;
  } catch (error) {
    logger.error("Error checking images:", error);
    throw error;
  }
}
