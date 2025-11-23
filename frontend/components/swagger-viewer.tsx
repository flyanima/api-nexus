'use client';

import dynamic from 'next/dynamic';
import 'swagger-ui-react/swagger-ui.css';
import YAML from 'yaml';
import { useMemo } from 'react';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false });

export default function SwaggerViewer({ spec }: { spec: string | object }) {
  const parsedSpec = useMemo(() => {
    if (typeof spec === 'object') return spec;
    try {
      return JSON.parse(spec);
    } catch {
      try {
        return YAML.parse(spec);
      } catch {
        return null;
      }
    }
  }, [spec]);

  if (!parsedSpec) return <div className="text-red-500 p-4">Invalid OpenAPI Spec (JSON or YAML required)</div>;

  return <SwaggerUI spec={parsedSpec} />;
}
