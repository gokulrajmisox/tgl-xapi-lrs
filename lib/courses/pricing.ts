export const MIN_COURSE_PRICE_PAISE = 0;
export const MAX_COURSE_PRICE_PAISE = 0;
export const COURSE_CURRENCY = "INR" as const;

export function validateCoursePricePaise(pricePaise: number): {
  valid: boolean;
  error?: string;
} {
  if (!Number.isInteger(pricePaise) || pricePaise < 0) {
    return {
      valid: false,
      error: "Internal Flowgrid Learning curriculum price must be 0.",
    };
  }
  return { valid: true };
}
