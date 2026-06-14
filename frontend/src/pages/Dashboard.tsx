import { useQuery } from "@tanstack/react-query";
import api from "../api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CalendarX, Clock, Activity, CheckCircle2, Calendar } from "lucide-react";
import { isToday, parseISO } from "date-fns";

export default function Dashboard() {
  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: async () => {
      const res = await api.get('/appointments');
      return res.data.data || [];
    },
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  if (isLoading) return <div className="flex items-center justify-center h-full">Loading...</div>;

  const stats = {
    total: appointments.length,
    today: appointments.filter((a: any) => isToday(parseISO(a.appointmentDate))).length,
    pending: appointments.filter((a: any) => a.status === 'PENDING').length,
    arrived: appointments.filter((a: any) => a.status === 'ARRIVED').length,
    completed: appointments.filter((a: any) => a.status === 'COMPLETED').length,
    noShow: appointments.filter((a: any) => a.status === 'NO_SHOW').length,
    cancelled: appointments.filter((a: any) => a.status === 'CANCELLED').length,
  };

  const statCards = [
    { title: "Total Appointments", value: stats.total, icon: <Activity className="text-blue-500" size={24} />, color: "border-blue-500/20 bg-blue-500/10" },
    { title: "Today's Appointments", value: stats.today, icon: <Calendar className="text-purple-500" size={24} />, color: "border-purple-500/20 bg-purple-500/10" },
    { title: "Pending", value: stats.pending, icon: <Clock className="text-yellow-500" size={24} />, color: "border-yellow-500/20 bg-yellow-500/10" },
    { title: "Arrived", value: stats.arrived, icon: <Users className="text-green-500" size={24} />, color: "border-green-500/20 bg-green-500/10" },
    { title: "Completed", value: stats.completed, icon: <CheckCircle2 className="text-blue-400" size={24} />, color: "border-blue-400/20 bg-blue-400/10" },
    { title: "No Show", value: stats.noShow, icon: <CalendarX className="text-red-500" size={24} />, color: "border-red-500/20 bg-red-500/10" },
  ];

  return (
    <div className="space-y-6 text-foreground">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-muted-foreground mt-1">Welcome back. Here is the summary of the clinic's appointments.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat, i) => (
          <Card key={i} className={`shadow-sm border transition-all hover:shadow-md ${stat.color}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
