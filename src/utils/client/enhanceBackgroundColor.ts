// Add this function outside the BayDetail component
export const enhanceBackgroundColor = (
  originalColor: string | null | undefined
) => {
  // Default color if no color provided
  if (!originalColor || "#fff") return "rgba(173, 216, 230, 0.8)"; // Light blue default

  // If the original color is in hex format
  if (originalColor.startsWith("#")) {
    // Convert hex to RGB
    const r = parseInt(originalColor.slice(1, 3), 16);
    const g = parseInt(originalColor.slice(3, 5), 16);
    const b = parseInt(originalColor.slice(5, 7), 16);

    // Increase saturation and vibrance
    const max = Math.max(r, g, b);
    const enhanceFactor = 1.5; // Higher saturation boost factor
    const darkeningFactor = 0.7; // Stronger darkening for contrast

    // Calculate enhanced values with more aggressive enhancement
    const enhancedR =
      r === max
        ? Math.min(255, Math.floor(r * enhanceFactor))
        : Math.floor(r * darkeningFactor);
    const enhancedG =
      g === max
        ? Math.min(255, Math.floor(g * enhanceFactor))
        : Math.floor(g * darkeningFactor);
    const enhancedB =
      b === max
        ? Math.min(255, Math.floor(b * enhanceFactor))
        : Math.floor(b * darkeningFactor);

    // Convert back to hex
    return `#${enhancedR.toString(16).padStart(2, "0")}${enhancedG
      .toString(16)
      .padStart(2, "0")}${enhancedB.toString(16).padStart(2, "0")}`;
  }

  // If the original color is in rgb/rgba format
  if (originalColor.startsWith("rgb")) {
    const rgbMatch = originalColor.match(
      /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/
    );
    if (rgbMatch) {
      const r = parseInt(rgbMatch[1]);
      const g = parseInt(rgbMatch[2]);
      const b = parseInt(rgbMatch[3]);
      const a = rgbMatch[4] !== undefined ? rgbMatch[4] : 1;

      // Increase saturation and vibrance
      const max = Math.max(r, g, b);
      const enhanceFactor = 1.5; // Higher saturation boost factor
      const darkeningFactor = 0.7; // Stronger darkening for contrast

      // Calculate enhanced values with more aggressive enhancement
      const enhancedR =
        r === max
          ? Math.min(255, Math.floor(r * enhanceFactor))
          : Math.floor(r * darkeningFactor);
      const enhancedG =
        g === max
          ? Math.min(255, Math.floor(g * enhanceFactor))
          : Math.floor(g * darkeningFactor);
      const enhancedB =
        b === max
          ? Math.min(255, Math.floor(b * enhanceFactor))
          : Math.floor(b * darkeningFactor);

      return `rgba(${enhancedR}, ${enhancedG}, ${enhancedB}, ${a})`;
    }
  }

  // If we couldn't parse the color, return a default
  return "rgba(173, 216, 230, 0.8)"; // Light blue default
};
