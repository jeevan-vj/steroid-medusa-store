import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Test API response for product images
 */
export default async function testApiResponse({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  try {
    const products = await productModuleService.listProducts(
      { handle: "10x-syringes-3ml-15in" },
      { relations: ["images"], take: 1 }
    );

    if (products.length > 0) {
      const product = products[0];

      // Simulate what the store API would return
      const apiResponse = {
        id: product.id,
        title: product.title,
        handle: product.handle,
        images: product.images?.map(img => ({
          id: img.id,
          url: img.url
        }))
      };

      logger.info("\nAPI Response simulation:");
      logger.info(JSON.stringify(apiResponse, null, 2));
    }
  } catch (error) {
    logger.error("Error:", error);
  }
}
