"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { useAuthStore } from "@/store/useAuthStore";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function StaffDashboard() {
  const router = useRouter();
  const { user, login, logout } = useAuthStore();
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    // Mock Staff Login
    if (!user) {
      login({ id: "staff_1", name: "John Doe", phone: "9876543211", role: "STAFF" });
    }
  }, [user, login]);

  const fetchQueue = async () => {
    // Ideally fetch by staff's assigned branchId. Hardcoding null to fetch all for demo.
    const res = await fetch('/api/tickets');
    const data = await res.json();
    setTickets(data);
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateTicketStatus = async (id: string, status: string, customerPhone: string) => {
    try {
      await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      fetchQueue();
      toast.success(`Ticket marked as ${status}`);

      // Mock WhatsApp Notification
      if (status === 'SERVING') {
        toast("Mock WhatsApp Sent!", {
          description: `To ${customerPhone}: "It's your turn! Please proceed to the service area."`
        });
      }
    } catch (e) {
      toast.error("Failed to update ticket");
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!user || user.role !== "STAFF") return <div>Logging in as Staff...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Staff Dashboard</h1>
            <p className="text-gray-500">Welcome, {user.name}</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Live Queue Management</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Queue #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-bold text-lg">#{t.position}</TableCell>
                    <TableCell>{t.customer.name}</TableCell>
                    <TableCell>{t.service.name}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        t.status === 'WAITING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {t.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {t.status === 'WAITING' && (
                        <Button size="sm" onClick={() => updateTicketStatus(t.id, 'SERVING', t.customer.phone)}>
                          Call Next
                        </Button>
                      )}
                      {t.status === 'SERVING' && (
                        <Button size="sm" variant="outline" onClick={() => updateTicketStatus(t.id, 'COMPLETED', t.customer.phone)}>
                          Complete
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {tickets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No tickets in the queue.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
