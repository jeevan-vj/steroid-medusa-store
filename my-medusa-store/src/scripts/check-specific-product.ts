import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Check specific product images
 */
export default async function checkSpecificProduct({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  try {
    const handles = [
      "10x-syringes-3ml-15in",
      "tren",
      "anavar-nz"
    ];

    for (const handle of handles) {
      const products = await productModuleService.listProducts(
        { handle },
        { relations: ["images"], take: 1 }
      );

      if (products.length > 0) {
        const product = products[0];
        logger.info(`\nProduct: ${product.title}`);
        logger.info(`Handle: ${product.handle}`);
        if (product.images && product.images.length > 0) {
          product.images.forEach((img, idx) => {
            logger.info(`  Image ${idx + 1}: ${img.url}`);
          });
        } else {
          logger.info(`  No images`);
        }
      } else {
        logger.info(`\nProduct with handle "${handle}" not found`);
      }
    }
  } catch (error) {
    logger.error("Error:", error);
    throw error;
  }
}
