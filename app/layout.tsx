import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata={title:"Afterglow — Make your link feel like you",description:"The expressive bio link studio for a person, not just a list of URLs."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
