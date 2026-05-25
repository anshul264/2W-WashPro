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

interface JobCardProps {
  job: Job;
  onUpdateJob: (jobId: string, updates: Partial<Job>) => void;
  currentUserId?: string | null;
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

export function JobCard({ job, onUpdateJob, currentUserId }: JobCardProps) {
  const [beforeImage, setBeforeImage] = useState<string | null>(
    job.beforeImageUrl || null
  );
  const [afterImage, setAfterImage] = useState<string | null>(
    job.afterImageUrl || null
  );
  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  const service = services.find((s) => s.id === job.serviceId);
  const statusInfo = statusConfig[job.status];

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
    <div className="mt-4 p-4 bg-muted/50 rounded-lg">
      <h4 className="font-semibold mb-2">
        Upload {type.charAt(0).toUpperCase() + type.slice(1)} Photo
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
            className="w-full"
          >
            <Camera className="mr-2 h-4 w-4" />
            Select Photo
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
    if (job.workerId && job.workerId !== currentUserId) return null;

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
        return (
          <Button
            className="w-full bg-primary hover:bg-primary/90"
            onClick={() => onUpdateJob(job.id, { status: "Arrived" })}
          >
            I Have Arrived
          </Button>
        );
      case "Arrived":
        return (
          <>
            {renderImageUploader("before", beforeImage, beforeInputRef)}
            <Button
              className="w-full mt-4 bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={!beforeImage}
              onClick={() => onUpdateJob(job.id, { status: "Started" })}
            >
              Start Wash
            </Button>
          </>
        );
      case "Started":
        return (
          <>
            {renderImageUploader("after", afterImage, afterInputRef)}
            <Button
              className="w-full mt-4 bg-green-600 hover:bg-green-700"
              disabled={!afterImage}
              onClick={() => onUpdateJob(job.id, { status: "Completed" })}
            >
              Complete Job
            </Button>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Card className={cn("overflow-hidden shadow-md w-full", (job.status === "Declined" || (job.workerId && job.workerId !== currentUserId && job.status === "Accepted")) && "opacity-60 bg-muted")}>
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle className="mb-1">{service?.name}</CardTitle>
          <div className="text-sm text-muted-foreground">
            Job ID: {job.id.substring(0, 7)}
          </div>
        </div>
        <Badge
          className={cn(
            "text-white whitespace-nowrap",
            statusInfo.color
          )}
        >
          {statusInfo.label}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 text-sm">
           <div className="flex items-center">
            <User className="mr-3 h-4 w-4 text-muted-foreground" />
            <span>Customer ID: {job.userId.substring(0,7)}</span>
          </div>
          {bookingDate && (
            <div className="flex items-center">
              <Clock className="mr-3 h-4 w-4 text-muted-foreground" />
              <span>{format(bookingDate, "PPP, p")}</span>
            </div>
          )}
          <div className="flex items-center">
            <MapPin className="mr-3 h-4 w-4 text-muted-foreground" />
            <span>{job.location}</span>
          </div>
        </div>
        {(job.status === "Started" || job.status === "Completed") && job.beforeImageUrl && (
            <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold text-sm mb-2">Before</h4>
                    <div className="relative w-full aspect-video rounded-md overflow-hidden">
                        <Image src={job.beforeImageUrl} alt="Before wash" fill style={{ objectFit: 'cover' }} data-ai-hint="dirty car" />
                    </div>
                </div>
                 {job.afterImageUrl && (
                    <div>
                        <h4 className="font-semibold text-sm mb-2">After</h4>
                         <div className="relative w-full aspect-video rounded-md overflow-hidden">
                            <Image src={job.afterImageUrl} alt="After wash" fill style={{ objectFit: 'cover' }} data-ai-hint="clean car" />
                        </div>
                    </div>
                )}
            </div>
        )}
      </CardContent>
      {(renderActions() || job.status !== 'Completed' && job.status !== 'Declined') && <Separator />}
      <CardFooter className="flex justify-end gap-2 bg-muted/30 p-4">
        {renderActions()}
      </CardFooter>
    </Card>
  );
}
