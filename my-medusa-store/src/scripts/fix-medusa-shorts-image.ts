import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import * as fs from "fs";
import * as path from "path";

/**
 * Fix Medusa Shorts broken image
 */
export default async function fixMedusaShortsImage({ container }: ExecArgs) {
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
      img.url.includes("Screenshot%202025")
    );

    if (!brokenImage) {
      logger.info("No broken screenshot image found");
      return;
    }

    logger.info(`Current broken URL: ${brokenImage.url}`);

    // Option 1: Rename the file to match the URL-encoded name
    const oldFileName = "1761089901898-Screenshot 2025-10-15 at 12.22.56â¯PM.png";
    const newFileName = "1761089901898-medusa-shorts.png";
    const oldFilePath = path.join(process.cwd(), "static", oldFileName);
    const newFilePath = path.join(process.cwd(), "static", newFileName);

    if (fs.existsSync(oldFilePath)) {
      // Rename the file to a simpler name
      fs.renameSync(oldFilePath, newFilePath);
      logger.info(`Renamed file to: ${newFileName}`);

      // Update the product image URL
      const newUrl = `http://localhost:9000/static/${newFileName}`;

      await productModuleService.updateProducts(product.id, {
        images: product.images.map(img =>
          img.id === brokenImage.id
            ? { id: img.id, url: newUrl }
            : { id: img.id, url: img.url }
        )
      });

      logger.info(`Updated image URL to: ${newUrl}`);
      logger.info("✓ Fixed successfully!");
    } else {
      logger.error(`File not found: ${oldFilePath}`);
    }

  } catch (error) {
    logger.error("Error fixing image:", error);
    throw error;
  }
}
