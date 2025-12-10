import { auth } from "../lib/firebase";

export async function fetchWithAuth(url, options = {}) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) {
    throw new Error("No auth token available");
  }

  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
}
