import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSearchParams } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { Shield, Lock, Globe, CheckCircle } from "lucide-react";

export default function OAuthLogin() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error");

  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="bg-white/95 backdrop-blur border-slate-200 shadow-2xl">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Globe className="h-10 w-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              NEXOS Enterprise
            </CardTitle>
            <CardDescription className="text-gray-600">
              Universal Restaurant Operating System
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                Authentication failed. Please try again.
              </div>
            )}
            
            <div className="space-y-4">
              <Button
                onClick={handleGoogleLogin}
                className="w-full h-12 text-base font-medium bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 shadow-sm"
                data-testid="button-google-login"
              >
                <FcGoogle className="mr-3 h-5 w-5" />
                Continue with Google
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Enterprise Security</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Shield className="h-4 w-4 text-green-500 shrink-0" />
                <span>Military-grade encryption (AES-256)</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Lock className="h-4 w-4 text-green-500 shrink-0" />
                <span>SOC 2 Type II compliant</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                <span>PCI DSS certified for payment security</span>
              </div>
            </div>
          </CardContent>
          
          <CardFooter className="flex flex-col space-y-3 text-center">
            <p className="text-xs text-gray-500">
              By continuing, you agree to NEXOS Terms of Service and Privacy Policy
            </p>
            <p className="text-xs text-gray-400">
              © 2025 NEXOS Corporation. Enterprise Restaurant Technology.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}