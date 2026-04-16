import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { UserProvider } from '@/context/UserContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata = {
  title: 'GramConnect – Connecting Rural India to Opportunities',
  description: 'Discover government schemes, jobs, and training programs tailored for farmers, students, and job seekers in rural India.',
  keywords: 'government schemes, rural jobs, farmer schemes, PM Kisan, MGNREGA, scholarships, skill training',
  openGraph: {
    title: 'GramConnect',
    description: 'Rural opportunities at your fingertips',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${inter.variable} ${outfit.variable}`}>
        <ThemeProvider>
          <UserProvider>
            {children}
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
