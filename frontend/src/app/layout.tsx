import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Prospector - Ferramenta de Prospecção Ativa',
  description: 'Ferramenta de prospecção ativa de clientes para empresas de desenvolvimento web',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <nav className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center gap-8">
            <h1 className="text-xl font-bold text-indigo-600">Prospector</h1>
            <div className="flex gap-6">
              <a href="/" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Dashboard
              </a>
              <a href="/search" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Nova Busca
              </a>
              <a href="/leads" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Leads
              </a>
              <a href="/costs" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Custos API
              </a>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
