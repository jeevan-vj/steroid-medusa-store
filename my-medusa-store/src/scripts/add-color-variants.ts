import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows";

export default async function addColorVariants({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);

  try {
    logger.info("Fetching all products...");
    
    // Get all products
    const products = await productModuleService.listProducts();

    logger.info(`Found ${products.length} products`);

    for (const product of products) {
      logger.info(`Processing product: ${product.title} (ID: ${product.id})`);

      // Get full product details with relations
      const fullProduct = await productModuleService.retrieveProduct(product.id, {
        relations: ["options", "variants", "variants.options"]
      });

      // Skip if product already has color options
      const hasColorOption = fullProduct.options?.some(option => 
        option.title?.toLowerCase().includes('color') || 
        option.title?.toLowerCase().includes('colour')
      );

      if (hasColorOption) {
        logger.info(`Product ${fullProduct.title} already has color options, skipping...`);
        continue;
      }

      logger.info(`Adding color variants to product: ${fullProduct.title}`);

      // Define color options
      const colorOptions = [
        { title: "Color", values: ["Red", "Blue", "White", "Black"] }
      ];

      // Create new variants for each color
      const newVariants = [];
      for (const color of colorOptions[0].values) {
        // Find existing variant to copy pricing from
        const existingVariant = fullProduct.variants?.[0];
        
        newVariants.push({
          title: `${fullProduct.title} - ${color}`,
          sku: `${fullProduct.handle?.toUpperCase()}-${color.toUpperCase()}`,
          manage_inventory: existingVariant?.manage_inventory || true,
          allow_backorder: existingVariant?.allow_backorder || false,
          options: {
            "Color": color
          },
          prices: existingVariant?.prices || [
            {
              amount: 10000, // Default price in cents
              currency_code: "eur",
            }
          ],
        });
      }

      // Update the product with new options and variants
      await updateProductsWorkflow(container).run({
        input: {
          products: [
            {
              id: fullProduct.id,
              options: colorOptions,
              variants: newVariants,
            },
          ],
        },
      });

      logger.info(`Successfully added color variants to ${fullProduct.title}`);
    }

    logger.info("Color variants addition completed!");
  } catch (error) {
    logger.error("Error adding color variants:", error);
    throw error;
  }
}
