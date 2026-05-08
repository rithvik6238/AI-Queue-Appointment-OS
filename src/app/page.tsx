"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Building2, Scissors, User } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

interface Branch { id: string; name: string; address: string; }
interface Service { id: string; name: string; price: number; durationMins: number; }

export default function Home() {
  const router = useRouter();
  const { user, login } = useAuthStore();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [phone, setPhone] = useState("9876543210");
  const [name, setName] = useState("Guest User");

  useEffect(() => {
    fetch('/api/branches').then(r => r.json()).then(setBranches);
  }, []);

  useEffect(() => {
    if (selectedBranch) {
      fetch(`/api/services?branchId=${selectedBranch}`).then(r => r.json()).then(setServices);
    }
  }, [selectedBranch]);

  const handleJoinQueue = async () => {
    if (!selectedBranch || !selectedService) {
      toast.error("Please select branch and service");
      return;
    }

    // Mock Login if not logged in
    const mockUser = user || { id: "cust_123", name, phone, role: "CUSTOMER" as const };
    if (!user) login(mockUser);

    try {
      // Create mock payment interaction
      toast.loading("Processing Mock Razorpay Payment...", { id: "payment" });
      await new Promise(r => setTimeout(r, 1500));
      toast.success("Payment Successful! Joining Queue...", { id: "payment" });

      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: mockUser.id, // In a real app we'd create/upsert the customer first
          branchId: selectedBranch,
          serviceId: selectedService
        })
      });

      const data = await res.json();
      toast.success(`Joined Queue! ETA: ${data.estimatedWaitTimeMins} mins`);
      router.push(`/queue/${data.ticket.id}`);
    } catch (e) {
      toast.error("Failed to join queue");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">AI Queue OS</h1>
          <p className="mt-2 text-gray-600">Join the line without the wait.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Book Service / Walk-in</CardTitle>
            <CardDescription>Select a branch and service to join the virtual queue.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Your Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input className="pl-10" value={name} onChange={e => setName(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Select Branch</Label>
              <Select onValueChange={(val) => setSelectedBranch(val || "")} value={selectedBranch}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map(b => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedBranch && (
              <div className="space-y-2">
                <Label>Select Service</Label>
                <Select onValueChange={(val) => setSelectedService(val || "")} value={selectedService}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name} - ₹{s.price}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <Button className="w-full mt-6" onClick={handleJoinQueue} disabled={!selectedBranch || !selectedService}>
              Join Virtual Queue
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
