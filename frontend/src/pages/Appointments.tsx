import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { 
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { format, isToday, isTomorrow, isThisWeek, parseISO } from "date-fns";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function Appointments() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("TODAY");
  const [cancelDialogAppt, setCancelDialogAppt] = useState<any>(null);
  const [deleteDialogAppt, setDeleteDialogAppt] = useState<any>(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Midnight auto-refresh mechanism
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      if (now.getDate() !== currentDate.getDate() || now.getMonth() !== currentDate.getMonth() || now.getFullYear() !== currentDate.getFullYear()) {
        setCurrentDate(now);
      }
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [currentDate]);

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments', currentDate.toISOString().split('T')[0]],
    queryFn: async () => {
      const res = await api.get('/appointments');
      return res.data.data || [];
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string, status: string }) => {
      await api.patch(`/appointments/${id}/status`, { status });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success(`Appointment status updated to ${variables.status === 'NO_SHOW' ? 'Not Arrived' : variables.status}`);
      setCancelDialogAppt(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || "Failed to update appointment");
    }
  });

  const deleteAppointmentMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/appointments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success("Appointment deleted successfully");
      setDeleteDialogAppt(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || "Failed to delete appointment");
    }
  });

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appt: any) => {
      const matchesSearch = 
        appt.appointmentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appt.patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appt.patient.mobileNumber.includes(searchTerm);
      
      const matchesStatus = statusFilter === "ALL" || appt.status === statusFilter;
      
      let matchesDate = true;
      const apptDate = parseISO(appt.appointmentDate);
      
      if (dateFilter === "TODAY") {
        matchesDate = isToday(apptDate);
      } else if (dateFilter === "TOMORROW") {
        matchesDate = isTomorrow(apptDate);
      } else if (dateFilter === "THIS_WEEK") {
        matchesDate = isThisWeek(apptDate, { weekStartsOn: 1 });
      }
      
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [appointments, searchTerm, statusFilter, dateFilter, currentDate]);

  const stats = useMemo(() => {
    return filteredAppointments.reduce((acc: any, appt: any) => {
      acc.total++;
      if (appt.status === 'PENDING') acc.pending++;
      else if (appt.status === 'ARRIVED') acc.arrived++;
      else if (appt.status === 'COMPLETED') acc.completed++;
      else if (appt.status === 'NO_SHOW') acc.notArrived++;
      else if (appt.status === 'CANCELLED') acc.cancelled++;
      return acc;
    }, { total: 0, pending: 0, arrived: 0, completed: 0, notArrived: 0, cancelled: 0 });
  }, [filteredAppointments]);

  const getStatusBadgeColor = (status: string) => {
    switch(status) {
      case 'PENDING': return 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/50';
      case 'ARRIVED': return 'bg-green-500/20 text-green-500 border border-green-500/50';
      case 'COMPLETED': return 'bg-blue-500/20 text-blue-500 border border-blue-500/50';
      case 'NO_SHOW': return 'bg-red-500/20 text-red-500 border border-red-500/50';
      case 'CANCELLED': return 'bg-gray-500/20 text-gray-400 border border-gray-500/50';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/50';
    }
  };

  return (
    <div className="space-y-6 text-foreground">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          {dateFilter === "TODAY" ? (
            <>
              <h2 className="text-2xl font-bold tracking-tight">Today's Appointments</h2>
              <p className="text-muted-foreground">(Date: {format(currentDate, 'dd MMM yyyy')})</p>
            </>
          ) : (
            <h2 className="text-2xl font-bold tracking-tight">Appointments</h2>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-card p-4 rounded-md shadow-sm border border-border flex flex-col items-center justify-center">
          <span className="text-2xl font-bold">{stats.total}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1 text-center">Total</span>
        </div>
        <div className="bg-card p-4 rounded-md shadow-sm border border-border flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-yellow-500">{stats.pending}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1 text-center">Pending</span>
        </div>
        <div className="bg-card p-4 rounded-md shadow-sm border border-border flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-green-500">{stats.arrived}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1 text-center">Arrived</span>
        </div>
        <div className="bg-card p-4 rounded-md shadow-sm border border-border flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-blue-500">{stats.completed}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1 text-center">Completed</span>
        </div>
        <div className="bg-card p-4 rounded-md shadow-sm border border-border flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-red-500">{stats.notArrived}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1 text-center">Not Arrived</span>
        </div>
        <div className="bg-card p-4 rounded-md shadow-sm border border-border flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-gray-500">{stats.cancelled}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1 text-center">Cancelled</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-md shadow-sm border border-border">
        <Input 
          placeholder="Search ID, Name, or Mobile..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />
        <Select value={dateFilter} onValueChange={setDateFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter Date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TODAY">Today</SelectItem>
            <SelectItem value="TOMORROW">Tomorrow</SelectItem>
            <SelectItem value="THIS_WEEK">This Week</SelectItem>
            <SelectItem value="ALL">All Appointments</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="ARRIVED">Arrived</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="NO_SHOW">Not Arrived</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-md shadow-sm border border-border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center h-24"><Loader2 className="animate-spin mx-auto text-muted-foreground" /></TableCell></TableRow>
            ) : filteredAppointments.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center h-24 text-muted-foreground">No appointments found.</TableCell></TableRow>
            ) : (
              filteredAppointments.map((appt: any) => (
                <TableRow key={appt.id}>
                  <TableCell className="font-medium">{appt.appointmentId}</TableCell>
                  <TableCell>
                    {appt.patient.fullName} <span className="text-xs text-muted-foreground">({appt.patient.age}y)</span>
                  </TableCell>
                  <TableCell>{appt.patient.mobileNumber}</TableCell>
                  <TableCell>
                    {format(new Date(appt.appointmentDate), 'dd MMM yyyy')}<br/>
                    <span className="text-muted-foreground">{appt.appointmentTime}</span>
                  </TableCell>
                  <TableCell className="max-w-[150px] truncate" title={appt.reasonForVisit}>
                    {appt.reasonForVisit}
                  </TableCell>
                  <TableCell>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadgeColor(appt.status)}`}>
                      {appt.status === 'NO_SHOW' ? 'Not Arrived' : appt.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {appt.status === 'PENDING' && (
                      <Button size="sm" variant="outline" className="text-green-500 border-green-500/50 hover:bg-green-500/10"
                        onClick={() => updateStatusMutation.mutate({ id: appt.appointmentId, status: 'ARRIVED' })}
                        disabled={updateStatusMutation.isPending && updateStatusMutation.variables?.id === appt.appointmentId}>
                        {updateStatusMutation.isPending && updateStatusMutation.variables?.id === appt.appointmentId && updateStatusMutation.variables?.status === 'ARRIVED' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Arrived
                      </Button>
                    )}
                    {appt.status === 'ARRIVED' && (
                      <Button size="sm" variant="outline" className="text-blue-500 border-blue-500/50 hover:bg-blue-500/10"
                        onClick={() => updateStatusMutation.mutate({ id: appt.appointmentId, status: 'COMPLETED' })}
                        disabled={updateStatusMutation.isPending && updateStatusMutation.variables?.id === appt.appointmentId}>
                        {updateStatusMutation.isPending && updateStatusMutation.variables?.id === appt.appointmentId && updateStatusMutation.variables?.status === 'COMPLETED' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Complete
                      </Button>
                    )}
                    {(appt.status === 'PENDING' || appt.status === 'ARRIVED') && (
                      <>
                        <Button size="sm" variant="outline" className="text-red-500 border-red-500/50 hover:bg-red-500/10"
                          onClick={() => updateStatusMutation.mutate({ id: appt.appointmentId, status: 'NO_SHOW' })}
                          disabled={updateStatusMutation.isPending && updateStatusMutation.variables?.id === appt.appointmentId}>
                          {updateStatusMutation.isPending && updateStatusMutation.variables?.id === appt.appointmentId && updateStatusMutation.variables?.status === 'NO_SHOW' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Not Arrived
                        </Button>
                        <Button size="sm" variant="ghost" className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setCancelDialogAppt(appt)}
                          disabled={updateStatusMutation.isPending && updateStatusMutation.variables?.id === appt.appointmentId}>
                          Cancel
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-600/10 hover:text-red-700"
                      onClick={() => setDeleteDialogAppt(appt)}
                      disabled={deleteAppointmentMutation.isPending && deleteAppointmentMutation.variables === appt.appointmentId}>
                      {deleteAppointmentMutation.isPending && deleteAppointmentMutation.variables === appt.appointmentId && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!cancelDialogAppt} onOpenChange={(open) => !open && setCancelDialogAppt(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel the appointment for {cancelDialogAppt?.patient?.fullName}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (cancelDialogAppt) {
                  updateStatusMutation.mutate({ id: cancelDialogAppt.appointmentId, status: 'CANCELLED' });
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Yes, Cancel
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteDialogAppt} onOpenChange={(open) => !open && setDeleteDialogAppt(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Do you want to delete?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete the appointment for {deleteDialogAppt?.patient?.fullName}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (deleteDialogAppt) {
                  deleteAppointmentMutation.mutate(deleteDialogAppt.appointmentId);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
