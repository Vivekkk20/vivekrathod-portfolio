import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';
import {
  PRERENDER_ROUTES,
  getRouteSeoMeta,
  getStructuredDataForRoute,
} from './seo/seoConfig';

export { PRERENDER_ROUTES, getRouteSeoMeta, getStructuredDataForRoute };

export function render(url: string) {
  const html = renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>
  );

  return {
    html,
    meta: getRouteSeoMeta(url),
    jsonLd: getStructuredDataForRoute(url),
  };
}
