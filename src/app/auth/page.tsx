"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { getAuthCallbackUrl } from "@/lib/auth-redirect";
import { useRouter } from "next/navigation";
import LoginButton from "@/components/auth/LoginButton";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, MoonStar } from "lucide-react";
import { useAppLanguage } from "@/components/providers/LanguageProvider";

export default function AuthPage() {
    const router = useRouter();
    const { t } = useAppLanguage();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [isRecovery, setIsRecovery] = useState(false);
    const [newPassword, setNewPassword] = useState("");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const recoveryRequested = params.get("recovery") === "1" || localStorage.getItem("fj_auth_recovery") === "1";
        const authMessage = localStorage.getItem("fj_auth_message");

        if (recoveryRequested) {
            setIsRecovery(true);
            localStorage.removeItem("fj_auth_recovery");
        }
        if (authMessage) {
            setError(authMessage);
            localStorage.removeItem("fj_auth_message");
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
            if (event === "PASSWORD_RECOVERY") setIsRecovery(true);
        });
        return () => subscription.unsubscribe();
    }, []);

    const validateAccountForm = () => {
        if (!isSupabaseConfigured) {
            setError("Account services are unavailable in this build. Please continue as a guest for now.");
            return false;
        }
        if (!email.trim()) {
            setError("Enter your email address.");
            return false;
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return false;
        }
        return true;
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!validateAccountForm()) return;
        setLoading(true);

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });
            if (error) throw error;
            router.replace("/");
            router.refresh();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Sign in could not be completed.");
        } finally {
            setLoading(false);
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!validateAccountForm()) return;
        setLoading(true);

        try {
            const { error } = await supabase.auth.signUp({
                email: email.trim(),
                password,
                options: { emailRedirectTo: getAuthCallbackUrl() },
            });
            if (error) throw error;
            setSuccess("Account created. Open the confirmation link sent to your email, then return here to sign in.");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Your account could not be created.");
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordReset = async () => {
        setError(null);
        setSuccess(null);
        if (!isSupabaseConfigured) {
            setError("Account services are unavailable in this build. Please continue as a guest for now.");
            return;
        }
        if (!email.trim()) {
            setError("Enter your email first, then tap Forgot password.");
            return;
        }
        setLoading(true);
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: getAuthCallbackUrl("recovery") });
            if (error) throw error;
            setSuccess("If this email has an account, a secure password-reset link is on its way.");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "The reset email could not be sent.");
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        if (newPassword.length < 6) {
            setError("Your new password must be at least 6 characters.");
            return;
        }
        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            setSuccess("Your password has been updated. You are now signed in.");
            setIsRecovery(false);
            setNewPassword("");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Your password could not be updated.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 font-sans bg-background">
            {/* Left Panel - Visual & Quote */}
            <div className="hidden md:flex flex-col justify-between bg-[var(--fj-hero)] p-12 text-white relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[var(--fj-gold)]"><MoonStar /></span><h1 className="text-3xl font-serif font-bold tracking-tight">Faith Journey Pro</h1></div>
                    <p className="mt-3 text-white/65">Carry your private reading journey across devices.</p>
                </div>

                <div className="relative z-10 max-w-md">
                    <blockquote className="text-2xl font-serif italic leading-relaxed">
                        “Surely in the remembrance of Allah do hearts find comfort.”
                    </blockquote>
                    <p className="mt-4 font-medium text-[var(--fj-gold)]">Quran 13:28</p>
                </div>

            </div>

            {/* Right Panel - Auth Forms */}
            <div className="fj-auth-panel relative flex flex-col justify-center p-8 md:p-12 lg:p-16">
                <Link href="/" className="fj-auth-home-link absolute left-5 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-muted-foreground hover:bg-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /> {t("auth.home")}</Link>

                <div className="mx-auto w-full max-w-sm space-y-6">
                    <div className="space-y-2 text-center md:text-left">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary md:mx-0"><MoonStar className="h-7 w-7" /></div>
                        <h2 className="text-3xl font-serif font-bold tracking-tight">{isRecovery ? "Choose a new password" : t("auth.title")}</h2>
                        <p className="text-muted-foreground">{isRecovery ? "Use a secure password with at least 6 characters." : t("auth.subtitle")}</p>
                    </div>

                    {!isSupabaseConfigured && <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">{t("auth.servicesUnavailable")}</div>}

                    {isRecovery ? (
                        <form onSubmit={handlePasswordUpdate} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="new-password">New password</Label>
                                <Input
                                    id="new-password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={(event) => setNewPassword(event.target.value)}
                                    required
                                    minLength={6}
                                    className="h-11 rounded-xl bg-muted/30 border-primary/10 focus:border-primary/30"
                                />
                            </div>
                            {error && <div role="alert" className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
                            {success && <div role="status" className="flex gap-2 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{success}</div>}
                            <Button type="submit" className="w-full h-11 rounded-xl" disabled={loading || !isSupabaseConfigured}>
                                {loading ? "Updating password..." : "Update password"}
                            </Button>
                            <Button type="button" variant="ghost" className="w-full h-11 rounded-xl" onClick={() => setIsRecovery(false)}>Return to sign in</Button>
                        </form>
                    ) : <Tabs defaultValue="login" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1 rounded-xl">
                            <TabsTrigger value="login" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all text-sm font-medium">{t("auth.login")}</TabsTrigger>
                            <TabsTrigger value="signup" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all text-sm font-medium">{t("auth.signUp")}</TabsTrigger>
                        </TabsList>

                        <TabsContent value="login" className="space-y-4 animate-in fade-in-50 slide-in-from-left-2 duration-300">
                            <form onSubmit={handleLogin} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">{t("auth.email")}</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="h-11 rounded-xl bg-muted/30 border-primary/10 focus:border-primary/30"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="password">{t("auth.password")}</Label>
                                        <Button variant="link" className="px-0 font-normal h-auto text-xs text-muted-foreground" type="button" onClick={() => void handlePasswordReset()}>{t("auth.forgot")}</Button>
                                    </div>
                                    <Input
                                        id="password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="h-11 rounded-xl bg-muted/30 border-primary/10 focus:border-primary/30"
                                    />
                                </div>
                                {error && <div role="alert" className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
                                {success && <div role="status" className="flex gap-2 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{success}</div>}
                                <Button type="submit" className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-all shadow-lg shadow-primary/20" disabled={loading || !isSupabaseConfigured}>
                                    {loading ? <span className="animate-pulse">Signing in...</span> : t("auth.signIn")}
                                </Button>
                            </form>
                        </TabsContent>

                        <TabsContent value="signup" className="space-y-4 animate-in fade-in-50 slide-in-from-right-2 duration-300">
                            <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 mb-4">
                                <p className="text-xs text-primary/80 text-center">{t("auth.signupBenefit")}</p>
                            </div>
                            <form onSubmit={handleSignup} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="signup-email">{t("auth.email")}</Label>
                                    <Input
                                        id="signup-email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="h-11 rounded-xl bg-muted/30 border-primary/10 focus:border-primary/30"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="signup-password">{t("auth.password")}</Label>
                                    <Input
                                        id="signup-password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="h-11 rounded-xl bg-muted/30 border-primary/10 focus:border-primary/30"
                                    />
                                    <p className="text-[10px] text-muted-foreground">Must be at least 6 characters</p>
                                </div>
                                {error && <div role="alert" className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
                                {success && <div role="status" className="flex gap-2 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{success}</div>}
                                <Button type="submit" className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-all shadow-lg shadow-primary/20" disabled={loading || !isSupabaseConfigured}>
                                    {loading ? <span className="animate-pulse">Creating Account...</span> : t("auth.create")}
                                </Button>
                            </form>
                        </TabsContent>
                    </Tabs>}

                    {!isRecovery && <div className="relative my-2">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-muted" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">{t("auth.continueWith")}</span>
                        </div>
                    </div>}

                    {!isRecovery && <LoginButton className="w-full h-11 rounded-xl text-sm font-medium shadow-sm transition-all hover:scale-[1.01]" />}

                    {!isRecovery && <div className="relative my-2">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-muted" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">{t("auth.guest")}</span>
                        </div>
                    </div>}
                    {!isRecovery && <Button variant="outline" className="w-full h-11 rounded-xl border-dashed" onClick={() => router.push('/')}>
                        {t("auth.skip")}
                    </Button>}
                </div>
            </div>

        </div>
    );
}
