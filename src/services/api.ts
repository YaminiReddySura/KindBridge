// Centralized API Service for communicating with Express Backend
const API_BASE_URL = `${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api`;

function getHeaders(): HeadersInit {
  const token = localStorage.getItem("ngo_token");
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMsg = data.message || "Something went wrong. Please try again.";
    throw new Error(errorMsg);
  }
  return data;
}

export const api = {
  // Authentication & Profile
  auth: {
    login: async (credentials: any) => {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      return handleResponse(res);
    },
    register: async (userData: any) => {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      return handleResponse(res);
    },
    getProfile: async () => {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    updateProfile: async (profileData: any) => {
      const res = await fetch(`${API_BASE_URL}/auth/profile/edit`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(profileData),
      });
      return handleResponse(res);
    },
    getUsers: async () => {
      const res = await fetch(`${API_BASE_URL}/auth/users`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    deleteUser: async (id: number) => {
      const res = await fetch(`${API_BASE_URL}/auth/users/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Campaigns & Categories
  campaigns: {
    getAll: async (filters?: { category?: string; search?: string; status?: string }) => {
      const params = new URLSearchParams();
      if (filters?.category) params.append("category", filters.category);
      if (filters?.search) params.append("search", filters.search);
      if (filters?.status) params.append("status", filters.status);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const res = await fetch(`${API_BASE_URL}/campaigns${queryString}`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getById: async (id: number) => {
      const res = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getCategories: async () => {
      const res = await fetch(`${API_BASE_URL}/campaigns/categories`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    create: async (campaignData: any) => {
      const res = await fetch(`${API_BASE_URL}/campaigns`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(campaignData),
      });
      return handleResponse(res);
    },
    update: async (id: number, campaignData: any) => {
      const res = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(campaignData),
      });
      return handleResponse(res);
    },
    delete: async (id: number) => {
      const res = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Donations & Payments
  donations: {
    create: async (donationData: any) => {
      const res = await fetch(`${API_BASE_URL}/donations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(donationData),
      });
      return handleResponse(res);
    },
    getMyHistory: async () => {
      const res = await fetch(`${API_BASE_URL}/donations/my-history`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getAll: async () => {
      const res = await fetch(`${API_BASE_URL}/donations/all`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getPublicList: async () => {
      const res = await fetch(`${API_BASE_URL}/donations/public-list`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getReceipt: async (idOrNumber: number | string) => {
      const res = await fetch(`${API_BASE_URL}/donations/receipt/${encodeURIComponent(String(idOrNumber))}`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    verifyReceipt: async (receiptNumber: string) => {
      const res = await fetch(`${API_BASE_URL}/donations/verify/${encodeURIComponent(receiptNumber.trim())}`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Reports & Business Intelligence
  reports: {
    getSummary: async () => {
      const res = await fetch(`${API_BASE_URL}/reports/summary`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Volunteers
  volunteers: {
    getAll: async () => {
      const res = await fetch(`${API_BASE_URL}/volunteers`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    enlist: async (volunteerData: {
      name: string;
      email: string;
      phone?: string;
      role: string;
      campaign_id?: number | null;
      location?: string;
      message?: string;
    }) => {
      const res = await fetch(`${API_BASE_URL}/volunteers/enlist`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(volunteerData),
      });
      return handleResponse(res);
    },
  },
};

