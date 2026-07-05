import type { ReactNode } from 'react';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export function PageContainer({ children, className = '' }: PageContainerProps) {
  return <div className={`mx-auto max-w-7xl px-4 pb-20 md:px-6 md:pb-8 ${className}`}>{children}</div>;
}
