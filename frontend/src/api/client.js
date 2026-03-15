export const API_URL = "http://localhost:8000";

const fetchWithTimeout = async (url, options = {}, timeoutMs = 8000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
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
