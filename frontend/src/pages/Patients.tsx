import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../api";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

export default function Patients() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("LATEST_APPOINTMENT");

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const res = await api.get('/patients');
      return res.data.data || [];
    }
  });

  const getStatusBadgeColor = (status: string | null) => {
    if (!status) return 'bg-gray-500/20 text-gray-400 border border-gray-500/50';
    switch(status) {
      case 'PENDING': return 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/50';
      case 'ARRIVED': return 'bg-green-500/20 text-green-500 border border-green-500/50';
      case 'COMPLETED': return 'bg-blue-500/20 text-blue-500 border border-blue-500/50';
      case 'NO_SHOW': return 'bg-red-500/20 text-red-500 border border-red-500/50';
      case 'CANCELLED': return 'bg-gray-500/20 text-gray-400 border border-gray-500/50';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/50';
    }
  };

  const processedPatients = useMemo(() => {
    let filtered = patients.filter((p: any) => 
      p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.mobileNumber.includes(searchTerm)
    );

    filtered.sort((a: any, b: any) => {
      if (sortBy === "LATEST_APPOINTMENT") {
        const dateA = a.lastAppointmentDate ? new Date(a.lastAppointmentDate).getTime() : 0;
        const dateB = b.lastAppointmentDate ? new Date(b.lastAppointmentDate).getTime() : 0;
        return dateB - dateA;
      } else if (sortBy === "TOTAL_APPOINTMENTS") {
        return b.totalAppointments - a.totalAppointments;
      }
      return 0;
    });

    return filtered;
  }, [patients, searchTerm, sortBy]);

  return (
    <div className="space-y-6 text-foreground">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Patient Directory</h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-md shadow-sm border border-border">
        <Input 
          placeholder="Search by Name or Mobile..." 
          value={searchTerm}
          onChange={(e: any) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="LATEST_APPOINTMENT">Latest Appointment</SelectItem>
            <SelectItem value="TOTAL_APPOINTMENTS">Total Appointments</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-md shadow-sm border border-border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Patient Name</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Mobile Number</TableHead>
              <TableHead>Last Appointment</TableHead>
              <TableHead>Current Status</TableHead>
              <TableHead className="text-right">Total Appointments</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center h-24"><Loader2 className="animate-spin mx-auto text-muted-foreground" /></TableCell></TableRow>
            ) : processedPatients.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center h-24 text-muted-foreground">No patients found.</TableCell></TableRow>
            ) : (
              processedPatients.map((patient: any) => (
                <TableRow key={patient.id}>
                  <TableCell className="font-medium">{patient.fullName}</TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>{patient.mobileNumber}</TableCell>
                  <TableCell>
                    {patient.lastAppointmentDate 
                      ? format(new Date(patient.lastAppointmentDate), 'dd MMM yyyy')
                      : 'N/A'
                    }
                  </TableCell>
                  <TableCell>
                    {patient.currentStatus ? (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadgeColor(patient.currentStatus)}`}>
                        {patient.currentStatus === 'NO_SHOW' ? 'Not Arrived' : patient.currentStatus}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-primary">{patient.totalAppointments}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
