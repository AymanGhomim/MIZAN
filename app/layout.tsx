import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import DemoGate from '../components/demo-gate';
export const metadata: Metadata={title:'ميزان | الإدارة المالية',description:'عرض تجريبي لإدارة أرصدة الشركات'};
const arabic=localFont({src:[{path:'../node_modules/@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-arabic-400-normal.woff2',weight:'400'},{path:'../node_modules/@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-arabic-700-normal.woff2',weight:'700'}],variable:'--fa',adjustFontFallback:false});
const latin=localFont({src:[{path:'../node_modules/@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-latin-400-normal.woff2',weight:'400'},{path:'../node_modules/@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-latin-700-normal.woff2',weight:'700'}],variable:'--fl',adjustFontFallback:false});
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl" className={`${arabic.variable} ${latin.variable}`}><body><DemoGate>{children}</DemoGate></body></html>}
