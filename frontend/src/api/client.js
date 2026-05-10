export const API_URL = "http://127.0.0.1:8000";

const fetchWithTimeout = async (url, options = {}, timeoutMs = 8000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  // Auto-inject JWT token if it exists in local storage
  const userStr = localStorage.getItem('finora_user');
  let authHeaders = {};
  if (userStr) {
     try {
       const user = JSON.parse(userStr);
       if (user.access_token) {
         authHeaders["Authorization"] = `Bearer ${user.access_token}`;
       }
     } catch(e) {}
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...authHeaders,
        ...(options.headers || {})
      },
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    if (err.name === 'AbortError') {
      throw new Error("Request timed out after " + (timeoutMs / 1000) + " seconds. Backend might be down or busy.");
    }
    throw err;
  }
};

const handleResponse = async (response) => {
  if (!response.ok) {
    let errorMessage = "Request failed";
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorData.message || errorMessage;
    } catch (e) {
      // could not parse json
    }
    throw new Error(errorMessage);
  }
  return response.json();
};

export const loginUser = async (email, password) => {
  const response = await fetchWithTimeout(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
};

export const registerUser = async (name, email, password) => {
  const response = await fetchWithTimeout(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return handleResponse(response);
};

export const loginWithGoogle = async (googlePayload) => {
  const response = await fetchWithTimeout(`${API_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(googlePayload),
  });
  return handleResponse(response);
};

export const addExpense = async (amount, description) => {
  const response = await fetchWithTimeout(`${API_URL}/expenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount, description }),
  });
  return handleResponse(response);
};

export const getExpenses = async () => {
  const response = await fetchWithTimeout(`${API_URL}/expenses`);
  return handleResponse(response);
};

export const getStats = async () => {
  const response = await fetchWithTimeout(`${API_URL}/expenses/stats`);
  return handleResponse(response);
};

export const getForecasts = async (months = 3) => {
  const response = await fetchWithTimeout(`${API_URL}/forecasts?months=${months}`);
  return handleResponse(response);
};

export const getShortTermForecast = async (source = "synthetic") => {
  const response = await fetchWithTimeout(`${API_URL}/forecasts/short-term?source=${source}`);
  return handleResponse(response);
};

export const getBudget = async () => {
  const response = await fetchWithTimeout(`${API_URL}/expenses/budget`);
  return handleResponse(response);
};

export const deleteExpense = async (id) => {
  const response = await fetchWithTimeout(`${API_URL}/expenses/${id}`, {
    method: "DELETE"
  });
  // 204 No Content is normally returned, so we shouldn't strictly require json()
  if (!response.ok) {
    throw new Error("Failed to delete expense");
  }
  return true;
};
