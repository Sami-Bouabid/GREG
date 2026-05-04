const AUTH_TOKEN_KEY = "greg_auth_token";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export function setAuthToken(token) {
  if (!token) return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const errPayload = await response.json();
      if (errPayload?.error) {
        errorMessage = errPayload.error;
      }
    } catch {
      // Keep generic status message when body is not JSON.
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export function fetchModels() {
  return apiRequest("/api/models");
}

export function fetchConversations() {
  return apiRequest("/api/conversations");
}

export function fetchMessages(conversationId) {
  return apiRequest(`/api/conversations/${conversationId}/messages`);
}

export function sendMessage(payload) {
  return apiRequest("/api/message", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
