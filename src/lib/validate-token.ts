export const MAX_NAME_LENGTH = 32;
export const MAX_SYMBOL_LENGTH = 10;
// Keeps the metadata within Solana's transaction size limit.
export const MAX_URL_LENGTH = 200;

export type FormState = {
  name: string;
  symbol: string;
  image: string;
  metadata: string;
};

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function validate({ name, symbol, image, metadata }: FormState) {
  if (!name.trim()) return "Name is required";
  if (name.trim().length > MAX_NAME_LENGTH)
    return `Name must be ${MAX_NAME_LENGTH} characters or fewer`;
  if (!symbol.trim()) return "Symbol is required";
  if (symbol.trim().length > MAX_SYMBOL_LENGTH)
    return `Symbol must be ${MAX_SYMBOL_LENGTH} characters or fewer`;
  if (image && !isHttpUrl(image)) return "Image URL must be a valid http(s) URL";
  if (metadata && !isHttpUrl(metadata))
    return "Metadata must be a valid http(s) URL";
  if (image.trim().length > MAX_URL_LENGTH)
    return `Image URL must be ${MAX_URL_LENGTH} characters or fewer`;
  if (metadata.trim().length > MAX_URL_LENGTH)
    return `Metadata URI must be ${MAX_URL_LENGTH} characters or fewer`;
  return null;
}
