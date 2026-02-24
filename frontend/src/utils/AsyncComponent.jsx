import { lazy, Suspense } from 'react';
import Loader from '@components/common/Loader';

/**
 * Async Component Wrapper
 * Wraps lazy-loaded components with Suspense and error handling
 */
const AsyncComponent = (importFunc, fallback = null) => {
  const LazyComponent = lazy(importFunc);

  return (props) => (
    <Suspense fallback={fallback || <Loader fullScreen message="Loading..." />}>
      <LazyComponent {...props} />
    </Suspense>
  );
};

export default AsyncComponent;
