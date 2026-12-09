import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'ClearDocs — Document Workflow Manager',description:'A full-stack document template workflow prototype built with Next.js and React.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
