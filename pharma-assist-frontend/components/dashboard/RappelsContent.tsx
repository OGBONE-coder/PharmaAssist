export default function RappelsContent() {
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold text-text-primary">Gestion des rappels</h2>
            <p className="text-text-secondary">Configurez vos rappels de médicaments.</p>
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                <p className="text-sm text-text-secondary">
                    ⏰ Les rappels seront bientôt disponibles avec les notifications push.
                </p>
            </div>
        </div>
    );
}