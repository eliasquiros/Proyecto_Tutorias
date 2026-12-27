import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <main className="mx-auto max-w-xl p-4 pt-16">
      <h1 className="text-2xl font-semibold">
        {notFound ? "No encontramos esta página" : "Algo salió mal"}
      </h1>
      <p className="mt-2">
        {notFound
          ? "Revisá el enlace o volvé al inicio."
          : "Intentá de nuevo en unos minutos."}
      </p>
      <a className="mt-4 inline-block underline" href="/">
        Ir al inicio
      </a>
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="mt-4 overflow-x-auto text-sm">{error.stack}</pre>
      )}
    </main>
  );
}
