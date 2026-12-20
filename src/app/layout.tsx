import "./globals.css";
export const metadata = { title: "UWAK Command Center" };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
