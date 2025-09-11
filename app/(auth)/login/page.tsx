import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { GithubIcon } from "lucide-react";

export default function LoginPage() {
  async function signInWithGithub() {
    await authClient.signIn.social({
      provider: "github",
      callbackURL: "/",
      fetchOptions: {
        onSuccess: () => {
          toast.success("Successfully signed in with GitHub!");
        },
        onError: (error) => {
          toast.error(`Error signing in with GitHub: ${error.error.message}`);
        },
      },
    });
  }

  return (
    <Card className="shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Login</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-6">
          {/* Username */}
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              name="username"
              placeholder="Username"
              required
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Password"
              required
            />
          </div>

          {/* Remember me */}
          <div className="flex items-center space-x-2">
            <Checkbox id="remember" />
            <label htmlFor="remember" className="text-sm">
              Remember me
            </label>
          </div>

          {/* Button */}
          <Button
            type="submit"
            className="w-full bg-blue-600 text-white hover:bg-blue-700"
          >
            Sign in
          </Button>
          <div
            className="
    relative text-center text-sm
    after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center
    after:border-t after:border-border
  "
          >
            <span className="relative z-10 bg-card px-2">Or continue with</span>
          </div>

          {/* Social Login Buttons */}
          <div className="flex w-full gap-4 justify-center">
            <Button
              type="button"
              variant="outline"
              className="flex flex-1 items-center gap-2"
              onClick={() => signInWithGithub()} 
            >
              <GithubIcon className="w-5 h-5" />
              GitHub
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex flex-1 items-center gap-2"
              // onClick={() => signInWithGoogle()} 
            >
              Google
            </Button>
          </div>

          {/* Links */}
          <div className="text-sm text-gray-500 text-center space-y-2">
            <Link href="#" className="text-blue-500 hover:underline block">
              Forgot password?
            </Link>
            <p>
              Don’t have an account?{" "}
              <Link href="/register" className="text-blue-500 hover:underline">
                Register here
              </Link>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
