import toast from "react-hot-toast";
import { isFirebaseConfigured } from "@/lib/firebase";

// Placeholder content shown while Firebase is not connected (see README).
export const demoSettings = {
  companyName: "Your Company",
  email: "info@example.com",
  phone: "+00 00000 00000",
  address: "123 Example Street, Your City, Your State 000000",
  socialInstagram: "https://example.com",
  socialLinkedin: "https://example.com",
};

export const demoCategories = ["Commercial", "Educational", "Residential"];

const project = (id, projectName, category, status, thumbnail, galleryImages = []) => ({
  id, projectName, category, status, thumbnail, galleryImages,
  priority: 0,
  location: "Your City",
  client: "Sample Client",
  builtUpArea: "10,000 Sq. Ft.",
  timeline: "18 Months",
  description: "This is placeholder text. Replace it with a description of the project, its goals and how it was delivered.",
});

export const demoProjects = [
  project("demo-1", "Sample Office Building", "Commercial", "Completed", "/uploads/ai_project_commercial_1.png", ["/images/about-construction.png", "/images/about-construction-dark.png"]),
  project("demo-2", "Sample Apartments", "Residential", "Ongoing", "/uploads/ai_project_residential_1.png"),
  project("demo-3", "Sample Campus", "Educational", "Completed", "/uploads/ai_project_educational_1.png"),
  project("demo-4", "Sample Tower", "Commercial", "Ongoing", "/uploads/ai_project_commercial_2.png"),
  project("demo-5", "Sample Residences", "Residential", "Completed", "/uploads/ai_project_residential_2.png"),
];

const demoSections = [
  { title: "Structure", details: ["Sample cement brand", "Sample steel brand"] },
  { title: "Flooring", details: ["Sample tiles for living areas", "Sample tiles for bathrooms"] },
  { title: "Electrical", details: ["Sample wiring", "Sample switches"] },
];

export const demoPackages = [
  { id: "basic", name: "Basic Package", price: "₹0,000/sq.ft", color: "#0d9488", sections: demoSections },
  { id: "standard", name: "Standard Package", price: "₹0,000/sq.ft", color: "#d97706", sections: demoSections },
  { id: "premium", name: "Premium Package", price: "₹0,000/sq.ft", color: "#4f46e5", sections: demoSections },
];

const enquiry = (id, fullName, status, dateStr) => ({
  id, fullName, status, dateStr,
  email: "client@example.com",
  phone: "+00 00000 00000",
  city: "Your City",
  state: "Your State",
  contactMethod: "Phone",
  projectDescription: "This is a sample enquiry.",
});

export const demoEnquiries = [
  enquiry("enq-1", "Sample Client One", "New", "Jan 3, 2026"),
  enquiry("enq-2", "Sample Client Two", "Read", "Jan 2, 2026"),
  enquiry("enq-3", "Sample Client Three", "Responded", "Jan 1, 2026"),
];

export const demoAdmin = { uid: "demo", email: "admin@example.com", fullName: "Demo Admin", role: "admin" };

export const blockedInDemo = () => {
  if (isFirebaseConfigured) return false;
  toast.error("Demo mode: changes are not saved.");
  return true;
};
