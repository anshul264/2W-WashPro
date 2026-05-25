"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquareWarning } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { notifyAdminOfComplaint } from "@/ai/flows/complaint-notification-flow";

interface ComplaintDialogProps {
  orderId: string;
  userId: string;
}

export function ComplaintDialog({ orderId, userId }: ComplaintDialogProps) {
  const [open, setOpen] = useState(false);
  const [complaintText, setComplaintText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();

  const handleSubmit = async () => {
    if (!complaintText.trim() || !firestore) return;

    setIsSubmitting(true);
    try {
      // 1. Save to Firestore
      const complaintData = {
        orderId,
        userId,
        complaintText,
        complaintDateTime: serverTimestamp(),
        status: "open",
      };
      
      const complaintsRef = collection(firestore, "orders", orderId, "complaints");
      addDocumentNonBlocking(complaintsRef, complaintData);

      // 2. Notify Admin via Genkit Flow (simulated email)
      await notifyAdminOfComplaint({
        orderId,
        userId,
        complaintText,
      });

      toast({
        title: "Complaint Received",
        description: "Admin has been notified. We will get back to you soon.",
      });
      
      setOpen(false);
      setComplaintText("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send complaint. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-destructive border-destructive hover:bg-destructive/10">
          <MessageSquareWarning className="mr-2 h-4 w-4" /> Raise Complaint
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Report an Issue</DialogTitle>
          <DialogDescription>
            Tell us what went wrong. Your query will be sent directly to our admin team.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Textarea
            placeholder="Describe the issue with your wash..."
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
            className="min-h-[100px]"
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!complaintText.trim() || isSubmitting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isSubmitting ? "Sending..." : "Submit Query"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
