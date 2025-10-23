import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import axios from "axios";
import * as fs from "fs";
import * as path from "path";

/**
 * Verify all product images are accessible
 */
export default async function verifyProductImages({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  logger.info("Verifying all product images...\n");

  try {
    // Get all products with images
    const products = await productModuleService.listProducts({}, { relations: ["images"] });

    let totalImages = 0;
    let brokenImages = 0;
    let workingImages = 0;
    const brokenProducts: any[] = [];

    for (const product of products) {
      if (!product.images || product.images.length === 0) {
        continue;
      }

      for (const image of product.images) {
        totalImages++;
        const imageUrl = image.url;

        // Check if image is accessible
        let isAccessible = false;

        if (imageUrl.startsWith("http://localhost:9000/static/")) {
          // Check local file
          const filename = imageUrl.replace("http://localhost:9000/static/", "");
          const filePath = path.join(process.cwd(), "static", filename);
          isAccessible = fs.existsSync(filePath);

          if (!isAccessible) {
            logger.error(`✗ BROKEN - ${product.title}`);
            logger.error(`  URL: ${imageUrl}`);
            logger.error(`  File not found: ${filePath}`);
            logger.error(`  Product ID: ${product.id}`);
            logger.error("");
            brokenImages++;
            brokenProducts.push({
              id: product.id,
              title: product.title,
              handle: product.handle,
              imageUrl: imageUrl,
              reason: "File not found on disk"
            });
          } else {
            workingImages++;
          }
        } else if (imageUrl.startsWith("http")) {
          // Check external URL
          try {
            const response = await axios.head(imageUrl, { timeout: 5000 });
            if (response.status === 200) {
              isAccessible = true;
              workingImages++;
            } else {
              logger.error(`✗ BROKEN - ${product.title}`);
              logger.error(`  URL: ${imageUrl}`);
              logger.error(`  HTTP Status: ${response.status}`);
              logger.error(`  Product ID: ${product.id}`);
              logger.error("");
              brokenImages++;
              brokenProducts.push({
                id: product.id,
                title: product.title,
                handle: product.handle,
                imageUrl: imageUrl,
                reason: `HTTP ${response.status}`
              });
            }
          } catch (error) {
            logger.error(`✗ BROKEN - ${product.title}`);
            logger.error(`  URL: ${imageUrl}`);
            logger.error(`  Error: ${error.message}`);
            logger.error(`  Product ID: ${product.id}`);
            logger.error("");
            brokenImages++;
            brokenProducts.push({
              id: product.id,
              title: product.title,
              handle: product.handle,
              imageUrl: imageUrl,
              reason: error.message
            });
          }
        } else {
          // Relative path or broken URL
          logger.error(`✗ BROKEN - ${product.title}`);
          logger.error(`  URL: ${imageUrl}`);
          logger.error(`  Reason: Invalid URL format (relative path)`);
          logger.error(`  Product ID: ${product.id}`);
          logger.error("");
          brokenImages++;
          brokenProducts.push({
            id: product.id,
            title: product.title,
            handle: product.handle,
            imageUrl: imageUrl,
            reason: "Invalid URL format (relative path)"
          });
        }
      }
    }

    // Summary
    logger.info("\n" + "=".repeat(60));
    logger.info("IMAGE VERIFICATION COMPLETE");
    logger.info("=".repeat(60));
    logger.info(`Total products: ${products.length}`);
    logger.info(`Total images: ${totalImages}`);
    logger.info(`Working images: ${workingImages}`);
    logger.info(`Broken images: ${brokenImages}`);
    logger.info("=".repeat(60));

    if (brokenProducts.length > 0) {
      logger.info("\nBROKEN PRODUCTS:");
      logger.info("=".repeat(60));
      brokenProducts.forEach(p => {
        logger.info(`- ${p.title} (${p.handle})`);
        logger.info(`  ID: ${p.id}`);
        logger.info(`  Image: ${p.imageUrl}`);
        logger.info(`  Reason: ${p.reason}`);
        logger.info("");
      });
    }

    return { totalImages, workingImages, brokenImages, brokenProducts };
  } catch (error) {
    logger.error("Error verifying images:", error);
    throw error;
  }
}
