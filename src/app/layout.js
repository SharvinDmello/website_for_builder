import { Montserrat } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";


const montserrat = Montserrat({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "Your Company | Premium Construction & Architecture",
  description:
    "From vision to reality — Your Company delivers luxury construction and bespoke architectural design. Built with precision, crafted for generations.",
  icons: {
    icon: "/images/logo_design.png",
    shortcut: "/images/logo_design.png",
    apple: "/images/logo_design.png",
  },
  keywords: [
    "construction",
    "architecture",
    "luxury homes",
    "premium builder",
  ],
  authors: [{ name: "Your Company" }],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} antialiased`}
    >
      <body className="font-sans antialiased">

        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
