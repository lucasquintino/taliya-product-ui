import type { TokenRecord } from "./types.js";

export const spacingTokens = {
  "space.half": "2px",
  "space.1-half": "6px",
  "space.2-half": "10px",
  "space.4-half": "18px",
  "space.3-half": "14px",
  "space.5-half": "22px",
  "space.1": "4px",
  "space.2": "8px",
  "space.3": "12px",
  "space.4": "16px",
  "space.5": "20px",
  "space.6": "24px",
  "space.8": "32px",
  "space.10": "40px",
  "space.12": "48px",
  "space.14": "56px",
  "space.16": "64px"
} as const satisfies TokenRecord;

