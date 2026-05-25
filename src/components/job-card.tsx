"use client";

import Image from "next/image";
import {
  Car,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  Camera,
  Check,
  Ban,
  User,
  IndianRupee,
  ShieldCheck,
  KeyRound,
} from "lucide-react";
import { format } from "date-fns";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { Job, JobStatus } from "@/lib/types";
import { services } from "@/lib/data";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Input } from "./ui/input";
import { ComplaintDialog } from "./complaint-dialog";

interface JobCardProps {
  job: Job;
  onUpdateJob: (jobId: string, updates: Partial<Job>) => void;
  currentUserId?: string | null;
  viewMode?: "customer" | "worker";
}

const statusConfig: Record<
  JobStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  Pending: {
    label: "Pending",
    color: "bg-yellow-500",
    icon: <Clock className="h-4 w-4" />,
  },
  Accepted: {
    label: "Accepted",
    color: "bg-blue-500",
    icon: <CheckCircle className="h-4 w-4" />,
  },
  Arrived: {
    label: "Arrived",
    color: "bg-indigo-500",
    icon: <MapPin className="h-4 w-4" />,
  },
  Started: {
    label: "Wash in Progress",
    color: "bg-cyan-500",
    icon: <Car className="h-4 w-4" />,
  },
  Completed: {
    label: "Completed",
    color: "bg-green-500",
    icon: <Check className="h-4 w-4" />,
  },
  Declined: {
    label: "Declined",
    color: "bg-red-500",
    icon: <Ban className="h-4 w-4" />,
  },
};

export function JobCard({ job, onUpdateJob, currentUserId, viewMode }: JobCardProps) {
  const [beforeImage, setBeforeImage] = useState<string | null>(
    job.beforeImageUrl || null
  );
  const [afterImage, setAfterImage] = useState<string | null>(
    job.afterImageUrl || null
  );
  const [enteredCode, setEnteredCode] = useState("");
  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  const service = services.find((s) => s.id === job.serviceId);
  const statusInfo = statusConfig[job.status];
  const isWorkerMode = viewMode === "worker";
  const isCustomerMode = viewMode === "customer";
  
  // Logical ownership/assignment
  const isAssignedToMe = job.workerId === currentUserId;
  const isMyBooking = job.userId === currentUserId;

  const bookingDate = job.bookingDate instanceof Date 
    ? job.bookingDate 
    : (job.bookingDate as any)?.toDate();

  useEffect(() => {
    return () => {
      if (beforeImage && beforeImage.startsWith("blob:")) URL.revokeObjectURL(beforeImage);
      if (afterImage && afterImage.startsWith("blob:")) URL.revokeObjectURL(afterImage);
    };
  }, [beforeImage, afterImage]);

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "before" | "after"
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      if (type === "before") {
        setBeforeImage(imageUrl);
        onUpdateJob(job.id, { beforeImageUrl: imageUrl });
      } else {
        setAfterImage(imageUrl);
        onUpdateJob(job.id, { afterImageUrl: imageUrl });
      }
    }
  };

  const renderImageUploader = (
    type: "before" | "after",
    image: string | null,
    ref: React.RefObject<HTMLInputElement>
  ) => (
    <div className="mt-4 p-4 bg-muted/50 rounded-lg border-2 border-dashed">
      <h4 className="font-semibold mb-2 text-xs uppercase tracking-wider text-muted-foreground">
        {type} Wash Photo
      </h4>
      {image ? (
        <div className="relative w-full aspect-video rounded-md overflow-hidden">
          <Image src={image} alt={`${type} wash`} fill style={{ objectFit: 'cover' }} data-ai-hint="car wash" />
        </div>
      ) : (
        <>
          <Button
            variant="outline"
            onClick={() => ref.current?.click()}
            className="w-full h-24 flex flex-col gap-2"
          >
            <Camera className="h-6 w-6" />
            <span>Click to upload {type} photo</span>
          </Button>
          <input
            type="file"
            ref={ref}
            className="hidden"
            accept="image/*"
            onChange={(e) => handleImageUpload(e, type)}
          />
        </>
      )}
    </div>
  );

  const renderActions = () => {
    // Customers can raise complaints on completed orders
    if (isCustomerMode && isMyBooking && job.status === "Completed") {
      return <ComplaintDialog orderId={job.id} userId={currentUserId || "anon"} />;
    }

    // Only workers in worker mode can perform actions
    if (!isWorkerMode) return null;

    switch (job.status) {
      case "Pending":
        return (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onUpdateJob(job.id, { status: "Declined", workerId: currentUserId })}
            >
              <XCircle className="mr-2 h-4 w-4" /> Decline
            </Button>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              onClick={() => onUpdateJob(job.id, { status: "Accepted", workerId: currentUserId })}
            >
              <CheckCircle className="mr-2 h-4 w-4" /> Accept
            </Button>
          </>
        );
      case "Accepted":
        if (!isAssignedToMe) return <p className="text-xs text-muted-foreground italic">Assigned to another worker</p>;
        return (
          <Button
            className="w-full bg-primary hover:bg-primary/90"
            onClick={() => onUpdateJob(job.id, { status: "Arrived" })}
          >
            I Have Arrived
          </Button>
        );
      case "Arrived":
        if (!isAssignedToMe) return null;
        return (
          <div className="w-full">
            {renderImageUploader("before", beforeImage, beforeInputRef)}
            <Button
              className="w-full mt-4 bg-accent text-accent-foreground hover:bg-accent/90 font-bold"
              disabled={!beforeImage}
              onClick={() => onUpdateJob(job.id, { status: "Started" })}
            >
              Start Wash
            </Button>
          </div>
        );
      case "Started":
        if (!isAssignedToMe) return null;
        return (
          <div className="w-full space-y-4">
            {renderImageUploader("after", afterImage, afterInputRef)}
            <div className="space-y-2 p-3 bg-muted rounded-md">
              <label className="text-xs font-bold text-muted-foreground flex items-center gap-2 mb-2">
                <KeyRound size={14} className="text-primary"/> ENTER CUSTOMER CODE TO COMPLETE
              </label>
              <Input 
                placeholder="Ask customer for 4-digit code"
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value)}
                maxLength={4}
                className="text-center font-bold tracking-widest text-lg"
              />
            </div>
            <Button
              className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg font-bold"
              disabled={!afterImage || enteredCode !== job.validationCode}
              onClick={() => onUpdateJob(job.id, { status: "Completed" })}
            >
              Finish Job
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className={cn("overflow-hidden shadow-md w-full border-t-4", 
      statusInfo.color.replace('bg-', 'border-'),
      (job.status === "Declined" || (job.workerId && !isAssignedToMe && job.status === "Accepted" && !isMyBooking)) && "opacity-60 bg-muted"
    )}>
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 pb-2">
        <div>
          <CardTitle className="mb-1 text-lg font-bold">{service?.name}</CardTitle>
          <div className="text-[10px] text-muted-foreground uppercase font-mono tracking-tighter">
            ID: {job.id}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
           <Badge className={cn("text-white whitespace-nowrap", statusInfo.color)}>
            {statusInfo.label}
          </Badge>
          <div className="flex items-center text-sm font-black text-primary">
            <IndianRupee className="h-3 w-3 mr-0.5" />
            {job.price}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="space-y-3 text-sm">
           {isWorkerMode ? (
             <div className="flex items-center">
              <User className="mr-3 h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Cust ID: <span className="text-foreground font-mono">{job.userId.substring(0,8)}</span></span>
            </div>
           ) : (
             <div className="flex items-center">
              <ShieldCheck className="mr-3 h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Washer: <span className="text-foreground">{job.workerId ? job.workerId.substring(0,8) : 'Searching...'}</span></span>
            </div>
           )}
          
          {bookingDate && (
            <div className="flex items-center">
              <Clock className="mr-3 h-4 w-4 text-muted-foreground" />
              <span>{format(bookingDate, "PPP, p")}</span>
            </div>
          )}
          <div className="flex items-center">
            <MapPin className="mr-3 h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{job.location}</span>
          </div>

          {/* Code Visibility: ONLY show to Customer, NEVER to worker mode */}
          {isCustomerMode && isMyBooking && job.status !== 'Completed' && job.status !== 'Declined' && (
            <div className="mt-4 p-4 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-between shadow-inner">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Your Completion Code</span>
              <span className="text-2xl font-black tracking-[0.2em] text-primary">{job.validationCode}</span>
            </div>
          )}
        </div>

        {(job.status === "Started" || job.status === "Completed") && job.beforeImageUrl && (
            <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase">Before</h4>
                    <div className="relative w-full aspect-video rounded-md overflow-hidden border">
                        <Image src={job.beforeImageUrl} alt="Before wash" fill style={{ objectFit: 'cover' }} data-ai-hint="dirty vehicle" />
                    </div>
                </div>
                 {job.afterImageUrl && (
                    <div className="space-y-1">
                        <h4 className="text-[10px] font-bold text-muted-foreground uppercase">After</h4>
                         <div className="relative w-full aspect-video rounded-md overflow-hidden border">
                            <Image src={job.afterImageUrl} alt="After wash" fill style={{ objectFit: 'cover' }} data-ai-hint="clean vehicle" />
                        </div>
                    </div>
                )}
            </div>
        )}
      </CardContent>
      {renderActions() && (
        <>
          <Separator />
          <CardFooter className="flex justify-end gap-2 bg-muted/30 p-4">
            {renderActions()}
          </CardFooter>
        </>
      )}
    </Card>
  );
}
