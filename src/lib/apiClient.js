export function getApiBaseUrl() {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "https://melomind.onrender.com";

  return baseUrl.replace(/\/$/, "");
}

export function getApiUrl(pathname) {
  return `${getApiBaseUrl()}${pathname}`;
}