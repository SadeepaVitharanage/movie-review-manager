const BASE_URL = "http://localhost:5000/api";

async function handleResponse(response) {
  // Read the response body as JSON (our backend always returns JSON).
  const data = await response.json().catch(() => ({}));

  // response.ok is true for HTTP 200-299. Anything else means an error.
  if (!response.ok) {
    // Use the backend's message when available, otherwise a generic one.
    const message = data.message || "Something went wrong. Please try again.";
    throw new Error(message);
  }

  return data;
}

export async function getMovies() {
  const response = await fetch(`${BASE_URL}/movies`);
  return handleResponse(response);
}

export async function getMovie(id) {
  const response = await fetch(`${BASE_URL}/movies/${id}`);
  return handleResponse(response);
}

export async function addMovie(data) {
  const response = await fetch(`${BASE_URL}/movies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateMovie(id, data) {
  const response = await fetch(`${BASE_URL}/movies/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteMovie(id) {
  const response = await fetch(`${BASE_URL}/movies/${id}`, {
    method: "DELETE",
  });
  return handleResponse(response);
}

export async function changeStatus(id, status) {
  const response = await fetch(`${BASE_URL}/movies/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
}

export async function saveReview(id, rating, review) {
  const response = await fetch(`${BASE_URL}/movies/${id}/review`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating, review }),
  });
  return handleResponse(response);
}

export async function toggleFavorite(id) {
  const response = await fetch(`${BASE_URL}/movies/${id}/favorite`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  return handleResponse(response);
}

export async function searchMovies(filters = {}) {
  // Build a query string like ?title=abc&status=WATCHED from the filters object.
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    // Only include filters that actually have a value.
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const query = params.toString();
  const url = query
    ? `${BASE_URL}/movies/search?${query}`
    : `${BASE_URL}/movies/search`;

  const response = await fetch(url);
  return handleResponse(response);
}

export async function getStats() {
  const response = await fetch(`${BASE_URL}/movies/stats`);
  return handleResponse(response);
}
