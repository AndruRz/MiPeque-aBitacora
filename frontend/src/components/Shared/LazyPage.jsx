import { Suspense } from 'react';

export default function LazyPage({ children }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
