import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoPro DZ — مواقع احترافية لمحلات السيارات",
  description: "منصة عصرية لإنشاء وإدارة مواقع محلات بيع السيارات في الجزائر.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
