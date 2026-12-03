import { expect, it } from "vitest";
import { chartAreas, chartExtent, chartLine, chartScale } from "./components/chart-geometry";

it("reflects changed observations and leaves missing observations as gaps", () => {
  const extent=chartExtent([10,20,30]);
  expect(chartLine([10,20,30],300,120,...extent)).not.toEqual(chartLine([30,20,10],300,120,...extent));
  const paths=chartLine([10,null,20,30],300,120,...extent);
  expect(paths).toHaveLength(2);
  expect(paths[0]).not.toContain("C");
  expect(paths[1]).toContain("C");
  expect(chartAreas([10,null,20,30],300,120,...extent,120)).toHaveLength(1);
});

it("keeps zero, negative and singleton series finite without manufacturing missing values", () => {
  expect(chartLine([null,null],300,120,...chartExtent([null,null]))).toEqual([]);
  for (const values of [[0,0],[-10,0,10],[4]]) {
    const paths=chartLine(values,300,120,...chartExtent(values));
    expect(paths).toHaveLength(1);
    expect(paths.join()).not.toMatch(/NaN|Infinity/);
    expect(chartScale(values).ticks.every(Number.isFinite)).toBe(true);
  }
  expect(chartExtent([0,0])).toEqual([0,1]);
  expect(chartExtent([-10,10])).toEqual([-10,10]);
});
