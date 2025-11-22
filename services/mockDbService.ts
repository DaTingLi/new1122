import { MOCK_MOVIES } from "../constants";
import { Movie } from "../types";

/**
 * A very basic mock SQL executor that interprets the intent of the SQL string
 * and applies it to the Javascript Array.
 * 
 * NOTE: This is NOT a real SQL parser. It uses simple heuristics for demonstration.
 */
export const executeMockSql = (sql: string): string => {
  const normalizedSql = sql.toLowerCase();
  let result: Movie[] = [...MOCK_MOVIES];

  // 1. Filtering (Simple title match)
  if (normalizedSql.includes('where title')) {
    const match = normalizedSql.match(/title\s*=\s*['"](.*?)['"]/);
    if (match && match[1]) {
      const searchTitle = match[1];
      result = result.filter(m => m.title.includes(searchTitle));
    }
  }

  // 2. Sorting
  if (normalizedSql.includes('order by rating desc')) {
    result.sort((a, b) => b.rating - a.rating);
  } else if (normalizedSql.includes('order by rating asc')) {
    result.sort((a, b) => a.rating - b.rating);
  } else if (normalizedSql.includes('order by year desc')) {
    result.sort((a, b) => parseInt(b.year) - parseInt(a.year));
  }

  // 3. Limiting
  if (normalizedSql.includes('limit 1')) {
    result = result.slice(0, 1);
  }

  // Fallback for "Count" or other aggregations not implemented:
  // We return the full row data as JSON string to simulate the DB cursor dump.
  
  if (result.length === 0) {
    return JSON.stringify({ message: "No results found" });
  }

  // For specific column selection (rough approximation