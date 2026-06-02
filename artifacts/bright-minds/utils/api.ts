export function getApiBase(): string {
  if (typeof window !== "undefined" && window.location) {
    return "/api";
  }
  const domain = process.env.EXPO_PUBLIC_DOMAIN ?? "school-helper-hub.replit.app";
  return `https://${domain}/api`;
}
