import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription 
} from "@/components/ui/dialog";
import { 
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { format, isSameDay, parseISO } from "date-fns";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const QUICK_TAGS = {
  Morning: ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM"],
  Afternoon: ["01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"],
  Evening: ["05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"]
};

export default function Slots() {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  
  // Create State
  const [timeStr, setTimeStr] = useState("");
  const [capacity, setCapacity] = useState("1");

  // Edit State
  const [editingSlot, setEditingSlot] = useState<any>(null);
  const [editDateStr, setEditDateStr] = useState("");
  const [editTimeStr, setEditTimeStr] = useState("");
  const [editCapacity, setEditCapacity] = useState("");

  // Delete State
  const [deleteDialogSlot, setDeleteDialogSlot] = useState<any>(null);

  const { data: slots = [], isLoading } = useQuery({
    queryKey: ['slots'],
    queryFn: async () => {
      const res = await api.get('/slots');
      return res.data.data || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: async (timeOverride?: string) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate && selectedDate < today) {
        throw new Error("Cannot create slots for past dates");
      }
      const dateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
      await api.post('/slots', { 
        slotDate: dateStr, 
        slotTime: timeOverride || timeStr,
        capacity: parseInt(capacity) || 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] });
      toast.success("Slot created successfully");
      setTimeStr("");
      setCapacity("1");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || error.message || "Failed to create slot");
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      await api.patch(`/slots/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] });
      toast.success("Slot updated successfully");
      setEditingSlot(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || "Failed to update slot");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/slots/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] });
      toast.success("Slot deleted successfully");
      setDeleteDialogSlot(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || "Failed to delete slot");
    }
  });

  const enableMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/slots/${id}/enable`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] });
      toast.success("Slot enabled");
    }
  });

  const disableMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/slots/${id}/disable`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] });
      toast.success("Slot disabled");
    }
  });

  const handleEditClick = (slot: any) => {
    setEditingSlot(slot);
    setEditDateStr(format(parseISO(slot.slotDate), 'yyyy-MM-dd'));
    setEditTimeStr(slot.slotTime);
    setEditCapacity(slot.capacity.toString());
  };

  const handleUpdateSlot = () => {
    if (editingSlot) {
      updateMutation.mutate({
        id: editingSlot.id,
        data: { 
          slotDate: editDateStr, 
          slotTime: editTimeStr,
          capacity: parseInt(editCapacity) || 1
        }
      });
    }
  };

  // Filter slots for selected date and hide archived
  const filteredSlots = selectedDate 
    ? slots.filter((s: any) => isSameDay(parseISO(s.slotDate), selectedDate) && !s.isArchived)
    : [];

  const getSlotCountForDate = (date: Date) => {
    return slots.filter((s: any) => isSameDay(parseISO(s.slotDate), date) && !s.isArchived).length;
  };

  return (
    <div className="space-y-6 text-foreground">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Slot Management</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Calendar Section */}
        <div className="lg:col-span-1 bg-card p-4 rounded-md shadow-sm border border-border flex flex-col items-center">
          <h3 className="font-semibold text-lg self-start mb-4">Select Date</h3>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
            className="rounded-md border border-border shadow-sm w-full bg-card"
            components={{
              DayButton: (props: any) => {
                const { day, modifiers, ...rest } = props;
                const count = getSlotCountForDate(day.date);
                return (
                  <CalendarDayButton day={day} modifiers={modifiers} {...rest}>
                    <div className="flex flex-col items-center justify-center w-full h-full text-center">
                      <span>{day.date.getDate()}</span>
                      {count > 0 && <span className="text-[10px] text-muted-foreground leading-none">{count} slots</span>}
                    </div>
                  </CalendarDayButton>
                );
              }
            }}
          />
          <div className="mt-6 w-full space-y-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium">Default Capacity:</label>
              <Input 
                type="number" 
                min="1" 
                value={capacity} 
                onChange={(e) => setCapacity(e.target.value)}
                className="w-20"
              />
            </div>
            
            <h4 className="font-medium text-sm text-muted-foreground mt-4">Quick Add Slot</h4>
            
            <div className="space-y-3">
              {Object.entries(QUICK_TAGS).map(([period, times]) => (
                <div key={period}>
                  <div className="text-xs font-semibold text-muted-foreground mb-1">{period}</div>
                  <div className="flex flex-wrap gap-2">
                    {times.map(time => (
                      <Button 
                        key={time} 
                        variant="outline" 
                        size="sm" 
                        onClick={() => createMutation.mutate(time)}
                        disabled={createMutation.isPending || !selectedDate}
                        className="text-xs h-7"
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-border">
              <h4 className="font-medium text-sm text-muted-foreground mb-2">Manual Time Add</h4>
              <div className="flex gap-2">
                <Input 
                  placeholder="Time (e.g., 09:00 AM)"
                  value={timeStr}
                  onChange={(e: any) => setTimeStr(e.target.value)}
                />
                <Button 
                  onClick={() => createMutation.mutate(timeStr)} 
                  disabled={!selectedDate || !timeStr || createMutation.isPending}
                >
                  {createMutation.isPending && !Object.values(QUICK_TAGS).flat().includes(timeStr) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Add
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Slots List Section */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card p-4 rounded-md shadow-sm border border-border">
            <h3 className="font-semibold text-lg mb-4">
              Slots for {selectedDate ? format(selectedDate, 'dd MMMM yyyy') : 'Selected Date'}
            </h3>
            
            <div className="bg-card rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Booked</TableHead>
                    <TableHead>Remaining</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center h-24"><Loader2 className="animate-spin mx-auto text-muted-foreground" /></TableCell></TableRow>
                  ) : filteredSlots.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center h-24 text-muted-foreground">No slots for this date.</TableCell></TableRow>
                  ) : (
                    filteredSlots.map((slot: any) => (
                      <TableRow key={slot.id}>
                        <TableCell className="font-medium text-lg">{slot.slotTime}</TableCell>
                        <TableCell>{slot.capacity}</TableCell>
                        <TableCell>{slot.bookedCount}</TableCell>
                        <TableCell>{slot.capacity - slot.bookedCount}</TableCell>
                        <TableCell>
                          {slot.isActive 
                            ? <span className="px-2 py-1 bg-green-500/20 text-green-500 rounded-full text-xs font-semibold">Active</span>
                            : <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs font-semibold">Disabled</span>}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          {slot.isActive ? (
                            <Button size="sm" variant="outline" className="text-orange-500 border-orange-500/50 hover:bg-orange-500/10" 
                              onClick={() => disableMutation.mutate(slot.id)}
                              disabled={disableMutation.isPending && disableMutation.variables === slot.id}>
                                {disableMutation.isPending && disableMutation.variables === slot.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Disable
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" className="text-green-500 border-green-500/50 hover:bg-green-500/10"
                              onClick={() => enableMutation.mutate(slot.id)}
                              disabled={enableMutation.isPending && enableMutation.variables === slot.id}>
                                {enableMutation.isPending && enableMutation.variables === slot.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Enable
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => handleEditClick(slot)}>Edit</Button>
                          <Button size="sm" variant="destructive" onClick={() => setDeleteDialogSlot(slot)}>Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Slot Dialog */}
      <Dialog open={!!editingSlot} onOpenChange={(open) => !open && setEditingSlot(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Slot</DialogTitle>
            <DialogDescription>
              Update the date, time, or capacity for this slot.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Date (YYYY-MM-DD)</label>
              <Input 
                value={editDateStr} 
                onChange={(e: any) => setEditDateStr(e.target.value)} 
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Time (e.g. 09:00 AM)</label>
              <Input 
                value={editTimeStr} 
                onChange={(e: any) => setEditTimeStr(e.target.value)} 
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Capacity</label>
              <Input 
                type="number"
                min="1"
                value={editCapacity} 
                onChange={(e: any) => setEditCapacity(e.target.value)} 
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingSlot(null)}>Cancel</Button>
            <Button onClick={handleUpdateSlot} disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteDialogSlot} onOpenChange={(open) => !open && setDeleteDialogSlot(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Slot?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the slot at {deleteDialogSlot?.slotTime}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (deleteDialogSlot) {
                  deleteMutation.mutate(deleteDialogSlot.id);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Yes, Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
