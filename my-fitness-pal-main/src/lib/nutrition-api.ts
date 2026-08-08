export interface NutritionSearchResult {
  id: string;
  name: string;
  brand?: string;
  calories100g: number;
  protein100g: number;
  carbs100g: number;
  servingSize?: string;
}

function finite(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export async function searchNutrition(query: string, signal?: AbortSignal): Promise<NutritionSearchResult[]> {
  const url = new URL("https://world.openfoodfacts.org/cgi/search.pl");
  url.searchParams.set("search_terms", query);
  url.searchParams.set("search_simple", "1");
  url.searchParams.set("action", "process");
  url.searchParams.set("json", "1");
  url.searchParams.set("page_size", "8");
  url.searchParams.set("fields", "code,product_name,brands,nutriments,serving_size");

  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Nutrition database is unavailable right now.");

  const data = (await response.json()) as {
    products?: Array<{
      code?: string;
      product_name?: string;
      brands?: string;
      serving_size?: string;
      nutriments?: Record<string, unknown>;
    }>;
  };

  return (data.products ?? [])
    .map((product) => {
      const n = product.nutriments ?? {};
      const calories = finite(n["energy-kcal_100g"], finite(n["energy-kcal"], 0));
      const protein = finite(n["proteins_100g"], n["protein_100g"]);
      const carbs = finite(n["carbohydrates_100g"], n["carbohydrate_100g"]);

      return {
        id: product.code ?? crypto.randomUUID(),
        name: product.product_name?.trim() || "Unnamed food",
        brand: product.brands?.split(",")[0]?.trim() || undefined,
        calories100g: calories,
        protein100g: protein,
        carbs100g: carbs,
        servingSize: product.serving_size?.trim() || undefined,
      };
    })
    .filter((p) => p.name !== "Unnamed food" && (p.calories100g > 0 || p.protein100g > 0 || p.carbs100g > 0));
}

export function estimateFromResult(result: NutritionSearchResult, grams: number) {
  const multiplier = Math.max(0, grams) / 100;
  return {
    calories: Math.round(result.calories100g * multiplier),
    protein: Math.round(result.protein100g * multiplier * 10) / 10,
    carbs: Math.round(result.carbs100g * multiplier * 10) / 10,
  };
}
