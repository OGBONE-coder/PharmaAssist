import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    // Récupérer le token de session depuis les cookies
    const token = request.cookies.get("__session")?.value;

    // Vérifier si l'utilisateur essaie d'accéder à une route protégée
    const isProtectedRoute = request.nextUrl.pathname.startsWith("/dashboard");

    if (isProtectedRoute && !token) {
        // Rediriger vers la page de connexion si non connecté
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}

// Définir les routes où le middleware s'applique
export const config = {
    matcher: [
        "/dashboard/:path*",
        // Ajouter ici d'autres routes protégées plus tard
    ],
};