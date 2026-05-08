"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Users, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function QueueTracker() {
  const params = useParams();
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/tickets/${params.id}`);
      const data = await res.json();
      setTicket(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
    // Polling for real-time Mock updates (every 5 seconds)
    const interval = setInterval(fetchTicket, 5000);
    return () => clearInterval(interval);
  }, [params.id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!ticket || ticket.error) return <div className="min-h-screen flex items-center justify-center">Ticket not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-md mt-8 space-y-6">
        <Link href="/">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
        </Link>

        <div className="text-center">
          <h1 className="text-2xl font-bold">Your Live Queue Status</h1>
          <p className="text-gray-500">{ticket.branch.name}</p>
        </div>

        <Card className="border-t-4 border-t-primary shadow-lg">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-gray-500 text-sm font-normal uppercase tracking-wider">Your Number</CardTitle>
            <div className="text-6xl font-black text-gray-900 mt-2">
              #{ticket.position}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center mb-6">
              <span className={`px-4 py-1 rounded-full text-sm font-semibold ${
                ticket.status === 'WAITING' ? 'bg-yellow-100 text-yellow-800' :
                ticket.status === 'SERVING' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {ticket.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl text-center border">
                <Users className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                <div className="text-sm text-gray-500">People Ahead</div>
                <div className="text-2xl font-bold">{ticket.peopleAhead}</div>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl text-center border">
                <Clock className="w-6 h-6 mx-auto mb-2 text-orange-500" />
                <div className="text-sm text-gray-500">Est. Wait (AI)</div>
                <div className="text-2xl font-bold">{ticket.estimatedWaitTimeMins} <span className="text-sm font-normal text-gray-500">min</span></div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t text-sm text-gray-500">
              <div className="flex justify-between mb-2">
                <span>Service</span>
                <span className="font-medium text-gray-900">{ticket.service.name}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Price</span>
                <span className="font-medium text-gray-900">₹{ticket.service.price}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment</span>
                <span className="font-medium text-green-600">Paid (Razorpay Mock)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
