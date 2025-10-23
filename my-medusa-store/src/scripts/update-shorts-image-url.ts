import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Update Medusa Shorts image URL
 */
export default async function updateShortsImageUrl({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  try {
    // Get the Medusa Shorts product
    const products = await productModuleService.listProducts(
      { handle: "shorts" },
      { relations: ["images"] }
    );

    if (products.length === 0) {
      logger.error("Medusa Shorts product not found");
      return;
    }

    const product = products[0];
    logger.info(`Found product: ${product.title}`);

    if (!product.images || product.images.length === 0) {
      logger.error("No images found for this product");
      return;
    }

    // Find the broken image
    const brokenImage = product.images.find(img =>
      img.url.includes("Screenshot") || img.url.includes("1761089901898")
    );

    if (!brokenImage) {
      logger.info("No broken screenshot image found");
      return;
    }

    logger.info(`Current URL: ${brokenImage.url}`);

    // Update to the new filename
    const newUrl = "http://localhost:9000/static/1761089901898-medusa-shorts.png";

    await productModuleService.updateProducts(product.id, {
      images: product.images.map(img =>
        img.id === brokenImage.id
          ? { id: img.id, url: newUrl }
          : { id: img.id, url: img.url }
      )
    });

    logger.info(`✓ Updated image URL to: ${newUrl}`);

  } catch (error) {
    logger.error("Error updating image:", error);
    throw error;
  }
}
