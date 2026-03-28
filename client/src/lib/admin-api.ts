export function getAuthHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("authToken")}`,
  };
}

export function getBearerHeader(): Record<string, string> {
  return {
    Authorization: `Bearer ${localStorage.getItem("authToken")}`,
  };
}

async function apiCall(url: string, options: RequestInit = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || "Request failed");
  }
  return res.json();
}

export const adminApi = {
  // ─── Users ────────────────────────────────────────────────────────────────
  getUsers: () => apiCall("/api/admin/users", { headers: getAuthHeaders() }),
  updateUser: (id: string, data: any) =>
    apiCall(`/api/admin/users/${id}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  deleteUser: (id: string) =>
    apiCall(`/api/admin/users/${id}`, { method: "DELETE", headers: getBearerHeader() }),
  toggleUser: (id: string, isActive: boolean) =>
    apiCall(`/api/admin/users/${id}/toggle`, { method: "POST", headers: getAuthHeaders(), body: JSON.stringify({ isActive }) }),
  loginAsUser: (id: string) =>
    apiCall(`/api/admin/users/${id}/login-as`, { method: "POST", headers: getBearerHeader() }),

  // ─── Domains ──────────────────────────────────────────────────────────────
  getDomains: () => apiCall("/api/admin/domains", { headers: getAuthHeaders() }),
  createDomain: (data: any) =>
    apiCall("/api/admin/domains", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  deleteDomain: (id: string) =>
    apiCall(`/api/admin/domains/${id}`, { method: "DELETE", headers: getBearerHeader() }),
  approveDomain: (id: string) =>
    apiCall(`/api/admin/domains/${id}/approve`, { method: "POST", headers: getBearerHeader() }),
  setDefaultDomain: (id: string) =>
    apiCall(`/api/admin/domains/${id}/default`, { method: "PUT", headers: getBearerHeader() }),
  updateRetention: (id: string, retentionDays: number) =>
    apiCall(`/api/admin/domains/${id}/retention`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify({ retentionDays }) }),

  // ─── Settings ─────────────────────────────────────────────────────────────
  getAppSettings: () => apiCall("/api/admin/settings", { headers: getAuthHeaders() }),
  updateAppSettings: (data: any) =>
    apiCall("/api/admin/settings", { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  getSiteSettings: () => apiCall("/api/admin/site-settings", { headers: getAuthHeaders() }),
  updateSiteSettings: (data: any) =>
    apiCall("/api/admin/site-settings", { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  getImapSettings: () => apiCall("/api/admin/settings/imap", { headers: getAuthHeaders() }),
  saveImapSettings: (data: any) =>
    apiCall("/api/admin/settings/imap", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  getSmtpSettings: () => apiCall("/api/admin/settings/smtp", { headers: getAuthHeaders() }),
  saveSmtpSettings: (data: any) =>
    apiCall("/api/admin/settings/smtp", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  testSmtp: () =>
    apiCall("/api/admin/test/smtp", { method: "POST", headers: getBearerHeader() }),
  sendTestEmail: (email: string) =>
    apiCall("/api/admin/test/smtp/send", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify({ email }) }),

  // ─── Blog ─────────────────────────────────────────────────────────────────
  getBlogPosts: () => apiCall("/api/admin/blog", { headers: getAuthHeaders() }),
  createBlogPost: (data: any) =>
    apiCall("/api/admin/blog", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  updateBlogPost: (id: string, data: any) =>
    apiCall(`/api/admin/blog/${id}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  deleteBlogPost: (id: string) =>
    apiCall(`/api/admin/blog/${id}`, { method: "DELETE", headers: getBearerHeader() }),

  // ─── Pages ────────────────────────────────────────────────────────────────
  getPages: () => apiCall("/api/admin/pages", { headers: getAuthHeaders() }),
  updatePage: (slug: string, data: any) =>
    apiCall(`/api/admin/pages/${slug}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),

  // ─── Ads ──────────────────────────────────────────────────────────────────
  getAds: () => apiCall("/api/admin/ads", { headers: getAuthHeaders() }),
  createAd: (data: any) =>
    apiCall("/api/admin/ads", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  updateAd: (id: string, data: any) =>
    apiCall(`/api/admin/ads/${id}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  deleteAd: (id: string) =>
    apiCall(`/api/admin/ads/${id}`, { method: "DELETE", headers: getBearerHeader() }),

  // ─── Homepage ──────────────────────────────────────────────────────────────
  getHomepageContent: () => apiCall("/api/admin/homepage-content", { headers: getAuthHeaders() }),
  updateHomepageContent: (data: any) =>
    apiCall("/api/admin/homepage-content", { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),

  // ─── Landing Pages ─────────────────────────────────────────────────────────
  getLandingPageContent: () => apiCall("/api/admin/landing-page-content", { headers: getAuthHeaders() }),
  updateLandingPageContent: (slug: string, data: any) =>
    apiCall(`/api/admin/landing-page-content/${slug}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),

  // ─── FAQ Page ──────────────────────────────────────────────────────────────
  getFaqPageContent: () => apiCall("/api/admin/faq-page-content", { headers: getAuthHeaders() }),
  updateFaqPageContent: (data: any) =>
    apiCall("/api/admin/faq-page-content", { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),

  // ─── Contacts ─────────────────────────────────────────────────────────────
  getContacts: () => apiCall("/api/admin/contacts", { headers: getAuthHeaders() }),
  markContactRead: (id: string) =>
    apiCall(`/api/admin/contacts/${id}/read`, { method: "PUT", headers: getBearerHeader() }),
  deleteContact: (id: string) =>
    apiCall(`/api/admin/contacts/${id}`, { method: "DELETE", headers: getBearerHeader() }),

  // ─── Email Templates ───────────────────────────────────────────────────────
  getEmailTemplates: () => apiCall("/api/admin/email-templates", { headers: getAuthHeaders() }),
  createEmailTemplate: (data: any) =>
    apiCall("/api/admin/email-templates", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  updateEmailTemplate: (id: string, data: any) =>
    apiCall(`/api/admin/email-templates/${id}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  deleteEmailTemplate: (id: string) =>
    apiCall(`/api/admin/email-templates/${id}`, { method: "DELETE", headers: getBearerHeader() }),

  // ─── Storage ──────────────────────────────────────────────────────────────
  getStorageSettings: () => apiCall("/api/admin/storage-settings", { headers: getAuthHeaders() }),
  updateStorageSettings: (data: any) =>
    apiCall("/api/admin/storage-settings", { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),
  cleanupStorage: () =>
    apiCall("/api/admin/storage/cleanup", { method: "POST", headers: getBearerHeader() }),
  getNewsletterSubscribers: () => apiCall("/api/admin/newsletter-subscribers", { headers: getAuthHeaders() }),
  deleteNewsletterSubscriber: (id: string) =>
    apiCall(`/api/admin/newsletter-subscribers/${id}`, { method: "DELETE", headers: getBearerHeader() }),

  // ─── Domain Limits ─────────────────────────────────────────────────────────
  getDomainLimits: () => apiCall("/api/admin/domain-limits", { headers: getAuthHeaders() }),
  updateDomainLimits: (data: any) =>
    apiCall("/api/admin/domain-limits", { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),

  // ─── Domain Instructions ───────────────────────────────────────────────────
  getDomainInstructions: () => apiCall("/api/domain-instructions", { headers: getAuthHeaders() }),
  updateDomainInstructions: (data: any) =>
    apiCall("/api/admin/domain-instructions", { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(data) }),

  // ─── Logs ─────────────────────────────────────────────────────────────────
  getLogs: () => apiCall("/api/admin/logs", { headers: getAuthHeaders() }),

  // ─── Notifications ─────────────────────────────────────────────────────────
  createNotification: (data: any) =>
    apiCall("/api/admin/notifications", { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(data) }),

  // ─── Upload ───────────────────────────────────────────────────────────────
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      headers: getBearerHeader(),
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.url;
  },
};
