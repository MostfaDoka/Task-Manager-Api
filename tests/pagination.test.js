import {test , expect} from "vitest"
export const getPagination = (page, limit) => {
  return {
    skip: (page - 1) * limit,
    take: limit,
  };
};

test("get pagination",()=>{
  expect(getPagination(1, 10).skip).toBe(0)
  expect(getPagination(3, 10).skip).toBe(20)
  expect(getPagination(3, 10).take).toBe(10)
})