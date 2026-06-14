import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      console.log('[LOGIN] Attempting login...');
      console.log('[LOGIN] API URL:', api.defaults.baseURL);
      console.log('[LOGIN] Username:', username);
      
      const response = await api.post("/auth/login", { username, password });
      
      console.log('[LOGIN] Response received:', { success: response.data.success });
      
      if (response.data.success) {
        console.log('[LOGIN] Login successful, storing token and redirecting...');
        login(response.data.token, response.data.staff);
        navigate("/");
      }
    } catch (err: any) {
      console.error('[LOGIN] Login error:', err);
      console.error('[LOGIN] Error response:', err.response?.data);
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-2">
            <img 
              src="https://res.cloudinary.com/dnjezww3b/image/upload/v1781445954/ChatGPT_Image_Jun_14__2026__07_34_43_PM-removebg-preview_q5irh3.png" 
              alt="Clinic Logo" 
              className="h-16 object-contain"
            />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-center">Clinic Admin</CardTitle>
          <CardDescription className="text-center">Enter your credentials to sign in.</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-500 p-3 rounded-md text-sm">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input 
                id="username" 
                type="text" 
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" type="submit">Sign In</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
