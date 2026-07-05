import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { jsonOk, jsonError, handleOptions } from "@/lib/auth";
import { formatProduct } from "@/lib/format";
import { buildProductFilter } from "@/lib/product-filters";

export { handleOptions as OPTIONS };

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = req.nextUrl;
    const { filter, limit } = buildProductFilter({
      category: searchParams.get("category"),
      collection: searchParams.get("collection"),
      brand: searchParams.get("brand"),
      search: searchParams.get("search"),
      minPrice: searchParams.get("minPrice"),
      maxPrice: searchParams.get("maxPrice"),
      size: searchParams.get("size"),
      color: searchParams.get("color"),
      minRating: searchParams.get("minRating"),
      isNewArrival: searchParams.get("isNewArrival"),
      limit: searchParams.get("limit"),
    });

    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(limit);
    return jsonOk({ products: products.map(formatProduct), count: products.length });
  } catch (err) {
    console.error("Products list error:", err);
    return jsonError("Failed to fetch products", 500);
  }
}
