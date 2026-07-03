"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, User, Mail, Shield, Key, LogOut } from "lucide-react";
import { updateProfile, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/Firebase";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user?.displayName) {
      setDisplayName(user.displayName);
    }
  }, [user]);

  if (!user) {
    router.push("/login");
    return null;
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await updateProfile(auth.currentUser!, { displayName });
      // Rafraîchir l'utilisateur pour mettre à jour l'affichage
      await user.reload();
      setMessage({ type: "success", text: "Profil mis à jour avec succès !" });
      setIsEditing(false);
    } catch (error: any) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!user.email) return;
    setLoading(true);
    setMessage(null);
    try {
      await sendPasswordResetEmail(auth, user.email);
      setMessage({ type: "success", text: "Un email de réinitialisation a été envoyé." });
    } catch (error: any) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const getInitials = () => {
    if (user.displayName) {
      const names = user.displayName.split(" ");
      return names.map((n) => n[0]).join("").toUpperCase();
    }
    return user.email?.charAt(0).toUpperCase() || "U";
  };

  const role = user.role || "patient";

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="container mx-auto max-w-2xl px-4">
        <h1 className="text-3xl font-bold text-text-primary mb-6">Mon compte</h1>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-3">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-[#009E60]/20 text-[#009E60] text-2xl font-bold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <div>
                <span className="block text-lg font-medium text-text-primary">
                  {user.displayName || "Utilisateur"}
                </span>
                <span className="text-sm text-text-secondary capitalize">
                  {role.replace("_", " ")}
                </span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Email */}
            <div className="flex items-center gap-3 text-text-secondary">
              <Mail className="h-5 w-5" />
              <span>{user.email}</span>
            </div>

            {/* Rôle */}
            <div className="flex items-center gap-3 text-text-secondary">
              <Shield className="h-5 w-5" />
              <span className="capitalize">{role.replace("_", " ")}</span>
            </div>

            {/* Formulaire de modification du nom */}
            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between mb-2">
                <Label className="text-base font-medium">Nom d'affichage</Label>
                {!isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="text-[#009E60]"
                  >
                    Modifier
                  </Button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleUpdateProfile} className="space-y-3">
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Votre nom complet"
                    className="py-6 text-base"
                  />
                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      className="bg-[#009E60] hover:bg-[#007a4b] text-white"
                      disabled={loading}
                    >
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enregistrer"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        setDisplayName(user.displayName || "");
                      }}
                    >
                      Annuler
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="text-text-primary text-lg">{user.displayName || "Non défini"}</p>
              )}
            </div>

            {/* Messages */}
            {message && (
              <div
                className={`p-3 rounded-lg ${
                  message.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {message.text}
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-border">
              <Button
                variant="outline"
                className="w-full justify-start border-[#009E60] text-[#009E60] hover:bg-[#009E60]/10"
                onClick={handleResetPassword}
                disabled={loading}
              >
                <Key className="h-4 w-4 mr-2" />
                Réinitialiser le mot de passe
              </Button>

              <Button
                variant="destructive"
                className="w-full justify-start"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Se déconnecter
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}