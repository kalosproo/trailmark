import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
const inter = Inter({subsets:["latin"],variable:"--font-inter"});
const space = Space_Grotesk({subsets:["latin"],variable:"--font-space"});
const mono = JetBrains_Mono({subsets:["latin"],variable:"--font-mono"});
export const metadata:Metadata={title:{default:"Trailmark — Practice into proof",template:"%s · Trailmark"},description:"A personal trail of product thinking, practice and proof."};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body className={inter.variable+" "+space.variable+" "+mono.variable}>
 <a className="skip-link" href="#main">Skip to content</a>
 <header className="site-header"><Link className="brand" href="/" prefetch={false} aria-label="Trailmark home"><span aria-hidden="true">↗</span> trailmark</Link><nav aria-label="Main navigation"><Link href="/" prefetch={false}>Overview</Link><Link href="/work" prefetch={false}>Work</Link><Link href="/app">Workspace <span aria-hidden="true">↗</span></Link></nav></header>
 {children}<footer className="site-footer"><span>Practice. Make decisions. Leave proof.</span><span className="eyebrow">A trail in progress</span></footer>
 </body></html>;
}
