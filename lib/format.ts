export function day(v: string) {
  return new Date(v).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function hour(v: string) {
  return new Date(v).toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function words(v: string) {
  return v.replace(/_/g, " ");
}