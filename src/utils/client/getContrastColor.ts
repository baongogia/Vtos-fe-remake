/**
 * Determines whether a color is light or dark and returns an appropriate contrasting color.
 * @param backgroundColor - The background color in hex or rgb/rgba format
 * @returns A contrasting color for text (either black or white)
 */
export const getContrastColor = (
  backgroundColor: string | null | undefined
): string => {
  // Default to black text if no background color is provided
  if (!backgroundColor) return "#000000";

  // For hex colors
  if (backgroundColor.startsWith("#")) {
    const r = parseInt(backgroundColor.slice(1, 3), 16);
    const g = parseInt(backgroundColor.slice(3, 5), 16);
    const b = parseInt(backgroundColor.slice(5, 7), 16);
    return getContrastingTextColor(r, g, b);
  }

  // For rgb/rgba colors
  if (backgroundColor.startsWith("rgb")) {
    const rgbMatch = backgroundColor.match(
      /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/
    );
    if (rgbMatch) {
      const r = parseInt(rgbMatch[1]);
      const g = parseInt(rgbMatch[2]);
      const b = parseInt(rgbMatch[3]);
      return getContrastingTextColor(r, g, b);
    }
  }

  // Default to black if color parsing fails
  return "#000000";
};

/**
 * Calculates whether white or black text would provide better contrast against the background.
 * Using YIQ formula for luminance calculation which considers human perception of color.
 * @param r - Red component (0-255)
 * @param g - Green component (0-255)
 * @param b - Blue component (0-255)
 * @returns "#FFFFFF" for white text or "#000000" for black text
 */
const getContrastingTextColor = (r: number, g: number, b: number): string => {
  // YIQ formula to calculate perceived brightness
  // Weights are based on human perception of color components
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;

  // General threshold is 128, but 150 provides better contrast
  return yiq >= 150 ? "#000000" : "#FFFFFF";
};
