"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, Scissors, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const router = useRouter();
  const { user, login, logout } = useAuthStore();
  const [stats, setStats] = useState({ branches: 0, services: 0, queue: 0 });

  useEffect(() => {
    // Mock Admin Login
    if (!user) {
      login({ id: "admin_1", name: "Admin", phone: "9999999999", role: "ADMIN" });
    }
  }, [user, login]);

  useEffect(() => {
    const fetchStats = async () => {
      const [branches, tickets] = await Promise.all([
        fetch('/api/branches').then(r => r.json()),
        fetch('/api/tickets').then(r => r.json())
      ]);
      setStats({
        branches: branches.length,
        services: branches.reduce((acc: number, b: any) => acc + b.services.length, 0),
        queue: tickets.length
      });
    };
    fetchStats();
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!user || user.role !== "ADMIN") return <div>Logging in as Admin...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-500">System Overview</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Branches</CardTitle>
              <Building2 className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.branches}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Services</CardTitle>
              <Scissors className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.services}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Queue Tickets</CardTitle>
              <Users className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.queue}</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
