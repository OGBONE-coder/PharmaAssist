export function Footer() {
    return (
        <footer className="border-t border-border bg-background mt-auto">
            <div className="container mx-auto px-4 md:px-6 py-6 text-center text-sm text-text-secondary">
                <p>
                    © 2025 PharmaAssist AI. Tous droits réservés. Application de conseil
                    préventif et géolocalisation des pharmacies.
                </p>
                <div className="mt-2 flex justify-center gap-4 text-xs">
                    <a href="#" className="hover:text-primary transition-colors">
                        Mentions légales
                    </a>
                    <a href="#" className="hover:text-primary transition-colors">
                        Confidentialité
                    </a>
                    <a href="#" className="hover:text-primary transition-colors">
                        Contact
                    </a>
                </div>
            </div>
        </footer>
    );
}