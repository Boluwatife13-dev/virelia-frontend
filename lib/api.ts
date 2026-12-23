const base = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(message: string, status: number, data = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

let refreshing: Promise<boolean> | null = null;

function refresh() {
  refreshing ??= fetch(`${base}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
}

export async function api<T = unknown>(
  path: string,
  init: RequestInit = {},
  retry = true,
): Promise<T> {
  const form = init.body instanceof FormData;
  const res = await fetch(`${base}${path}`, {
    ...init,
    credentials: "include",
    headers: form
      ? init.headers
      : { "Content-Type": "application/json", ...init.headers },
  });

  if (res.status === 401 && retry && (await refresh())) {
    return api<T>(path, init, false);
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error ?? "Something went wrong", res.status, data);
  }

  return data as T;
}

export async function download(path: string, name: string) {
  let res = await fetch(`${base}${path}`, { credentials: "include" });

  if (res.status === 401 && (await refresh())) {
    res = await fetch(`${base}${path}`, { credentials: "include" });
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.error ?? "Download failed", res.status);
  }

  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export async function image(path: string) {
  let res = await fetch(`${base}${path}`, { credentials: "include" });

  if (res.status === 401 && (await refresh())) {
    res = await fetch(`${base}${path}`, { credentials: "include" });
  }

  return res.ok ? URL.createObjectURL(await res.blob()) : "";
}