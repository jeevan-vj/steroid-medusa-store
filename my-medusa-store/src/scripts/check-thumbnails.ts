import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import * as fs from "fs";
import * as path from "path";

/**
 * Check product thumbnails
 */
export default async function checkThumbnails({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  logger.info("Checking product thumbnails...\n");

  try {
    // Get all products
    const products = await productModuleService.listProducts({});

    let productsWithThumbnail = 0;
    let productsWithoutThumbnail = 0;
    let brokenThumbnails = 0;
    const brokenProducts: any[] = [];

    for (const product of products) {
      if (!product.thumbnail) {
        productsWithoutThumbnail++;
        logger.warn(`⚠ No thumbnail - ${product.title}`);
        continue;
      }

      productsWithThumbnail++;
      const thumbnailUrl = product.thumbnail;

      // Check if thumbnail is accessible
      let isAccessible = false;

      if (thumbnailUrl.startsWith("http://localhost:9000/static/")) {
        // Check local file
        const filename = thumbnailUrl.replace("http://localhost:9000/static/", "");
        const filePath = path.join(process.cwd(), "static", decodeURIComponent(filename));
        const filePathEncoded = path.join(process.cwd(), "static", filename);

        isAccessible = fs.existsSync(filePath) || fs.existsSync(filePathEncoded);

        if (!isAccessible) {
          logger.error(`✗ BROKEN THUMBNAIL - ${product.title}`);
          logger.error(`  URL: ${thumbnailUrl}`);
          logger.error(`  Product ID: ${product.id}`);
          logger.error(`  Handle: ${product.handle}`);
          logger.error("");
          brokenThumbnails++;
          brokenProducts.push({
            id: product.id,
            title: product.title,
            handle: product.handle,
            thumbnail: thumbnailUrl
          });
        }
      } else if (thumbnailUrl.startsWith("/images/products/") || thumbnailUrl.startsWith("/images/")) {
        // Relative path - broken
        logger.error(`✗ BROKEN THUMBNAIL (relative path) - ${product.title}`);
        logger.error(`  URL: ${thumbnailUrl}`);
        logger.error(`  Product ID: ${product.id}`);
        logger.error(`  Handle: ${product.handle}`);
        logger.error("");
        brokenThumbnails++;
        brokenProducts.push({
          id: product.id,
          title: product.title,
          handle: product.handle,
          thumbnail: thumbnailUrl
        });
      }
    }

    // Summary
    logger.info("\n" + "=".repeat(60));
    logger.info("THUMBNAIL CHECK COMPLETE");
    logger.info("=".repeat(60));
    logger.info(`Total products: ${products.length}`);
    logger.info(`Products with thumbnails: ${productsWithThumbnail}`);
    logger.info(`Products without thumbnails: ${productsWithoutThumbnail}`);
    logger.info(`Broken thumbnails: ${brokenThumbnails}`);
    logger.info("=".repeat(60));

    if (brokenProducts.length > 0) {
      logger.info("\nPRODUCTS WITH BROKEN THUMBNAILS:");
      logger.info("=".repeat(60));
      brokenProducts.forEach(p => {
        logger.info(`- ${p.title} (${p.handle})`);
        logger.info(`  ID: ${p.id}`);
        logger.info(`  Thumbnail: ${p.thumbnail}`);
        logger.info("");
      });
    }

    return { productsWithThumbnail, productsWithoutThumbnail, brokenThumbnails, brokenProducts };
  } catch (error) {
    logger.error("Error checking thumbnails:", error);
    throw error;
  }
}
