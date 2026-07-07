'use client';

import Link from 'next/link';
import { Button } from '@/shared/components/ui/button';

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="space-y-6 py-12 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            Bem-vindo ao Prospecção Ativa
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A plataforma moderna de produtividade e gerenciamento de arquivos. Organize, compartilhe e colabore com facilidade.
          </p>
        </div>

        <div className="flex gap-4 justify-center pt-4">
          <Link href="/login">
            <Button size="lg" variant="default">
              Entrar
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline">
              Registrar
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Funcionalidades</h2>
          <p className="text-muted-foreground">Tudo que você precisa para gerenciar seus arquivos</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: '📁',
              title: 'Gerenciamento de Arquivos',
              description: 'Organize seus arquivos em pastas e acesse-os de qualquer lugar',
            },
            {
              icon: '🔍',
              title: 'Pesquisa Avançada',
              description: 'Encontre seus arquivos rapidamente com busca inteligente',
            },
            {
              icon: '🤝',
              title: 'Compartilhamento',
              description: 'Compartilhe arquivos com controle granular de permissões',
            },
            {
              icon: '🔒',
              title: 'Segurança',
              description: 'Seus dados são protegidos com criptografia de ponta a ponta',
            },
            {
              icon: '⚡',
              title: 'Performance',
              description: 'Acesso rápido e responsivo aos seus arquivos',
            },
            {
              icon: '🌙',
              title: 'Tema Escuro',
              description: 'Trabalhe confortavelmente com tema claro ou escuro',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-lg border border-border bg-card hover:shadow-lg transition-shadow"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="space-y-6 py-12 text-center">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold">Pronto para começar?</h2>
          <p className="text-muted-foreground">
            Crie sua conta agora e comece a gerenciar seus arquivos de forma inteligente.
          </p>
        </div>

        <Link href="/register">
          <Button size="lg" variant="default">
            Criar Conta Grátis
          </Button>
        </Link>
      </section>
    </div>
  );
}
