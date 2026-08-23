import { describe, expect, it } from "vitest";

function paginate<T>(items: T[], page: number, limit: number) {
  const start = (page - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    total: items.length,
    page,
    limit,
  };
}

describe("Pagination helper", () => {
  it("returns the correct page", () => {
    const items = [1, 2, 3, 4, 5];

    const result = paginate(items, 2, 2);

    expect(result.data).toEqual([3, 4]);
    expect(result.total).toBe(5);
    expect(result.page).toBe(2);
    expect(result.limit).toBe(2);
  });

  it("returns an empty array when page is beyond the data", () => {
    const result = paginate([1, 2], 5, 2);

    expect(result.data).toEqual([]);
    expect(result.total).toBe(2);
  });
});