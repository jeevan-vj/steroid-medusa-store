import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Modules } from "@medusajs/framework/utils";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { q, limit = 12, offset = 0, region_id } = req.query;
  
  if (!q || typeof q !== 'string') {
    return res.json({ products: [], count: 0 });
  }

  try {
    const productModuleService = req.scope.resolve(Modules.PRODUCT);
    
    // Search products by title, description, and handle
    const [products, count] = await productModuleService.listAndCount(
      {
        $or: [
          { title: { $ilike: `%${q}%` } },
          { description: { $ilike: `%${q}%` } },
          { handle: { $ilike: `%${q}%` } }
        ]
      },
      {
        relations: ["variants", "images", "categories", "tags"],
        take: Number(limit),
        skip: Number(offset),
        order: { created_at: "DESC" }
      }
    );

    // Filter products by region if provided
    let filteredProducts = products;
    if (region_id) {
      // You can add region-specific filtering logic here
      // For now, we'll return all products
    }

    res.json({ 
      products: filteredProducts, 
      count: filteredProducts.length,
      query: q
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ 
      error: 'Search failed',
      products: [],
      count: 0 
    });
  }
}

