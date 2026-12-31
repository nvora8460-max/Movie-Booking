const API_BASE_URL = "http://localhost:5000/api";

const getHeaders = (isMultipart = false) => {
  const headers = {};
  if (!isMultipart) {
    headers["Content-Type"] = "application/json";
  }
  const token = localStorage.getItem("cinesphere_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// Generic fetch wrapper
const request = async (endpoint, options = {}) => {
  const isMultipart = options.body instanceof FormData;
  const config = {
    ...options,
    headers: {
      ...getHeaders(isMultipart),
      ...(options.headers || {}),
    },
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error.message);
    throw error;
  }
};

export const movieApi = {
  getMovies: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/movies${query ? `?${query}` : ""}`);
  },

  getMovieById: (id) => request(`/movies/${id}`),

  createMovie: (data) =>
    request("/movies", {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  updateMovie: (id, data) =>
    request(`/movies/${id}`, {
      method: "PUT",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  deleteMovie: (id) =>
    request(`/movies/${id}`, {
      method: "DELETE",
    }),

  seedMovies: () => request("/movies/seed"),
};

export const bookingApi = {
  getOccupiedSeats: (movieId, date, time) => {
    const query = new URLSearchParams({ movieId, date, time }).toString();
    return request(`/bookings/occupied?${query}`);
  },

  createBooking: (bookingData) =>
    request("/bookings", {
      method: "POST",
      body: JSON.stringify(bookingData),
    }),

  getMyBookings: (email = "") => {
    const query = email ? `?email=${encodeURIComponent(email)}` : "";
    return request(`/bookings/my-bookings${query}`);
  },

  getBookingById: (id) => request(`/bookings/${id}`),

  cancelBooking: (id) =>
    request(`/bookings/${id}/cancel`, {
      method: "PUT",
    }),

  getAllBookings: () => request("/bookings/all"),
};

export const authApi = {
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  register: (userData) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  getMe: () => request("/auth/me"),

  updateProfile: (data) =>
    request("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};
