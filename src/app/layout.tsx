import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Sans } from 'next/font/google';
import './globals.css';

// Font toi uu cho tieng Viet
const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-inter',
});

const notoSans = Noto_Sans({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-noto-sans',
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: {
    default: 'Tìm kiếm và khám phá du lịch Thành phố Hồ Chí Minh',
    template: '%s · Du lịch Thành phố Hồ Chí Minh',
  },
  description:
    'Tìm kiếm và khám phá du lịch Thành phố Hồ Chí Minh: tra cứu địa giới hành chính sau sáp nhập 01/07/2025 và nhận gợi ý điểm đến bằng câu hỏi tự nhiên hoặc giọng nói.',
  keywords: ['du lịch', 'Thành phố Hồ Chí Minh', 'TP.HCM', 'địa giới hành chính', 'sáp nhập 2025', 'knowledge graph', 'AI'],
  authors: [{ name: 'RAG Tourism Team' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4f46e5',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${inter.variable} ${notoSans.variable}`}>
      <body className={`${notoSans.className} min-h-screen antialiased`}>{children}</body>
    </html>
  );
}
