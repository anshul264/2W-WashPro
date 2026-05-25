"use client";

import { useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserBooking } from "@/components/user-booking";
import { WorkerDashboard } from "@/components/worker-dashboard";
import type { Job } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import {
  useFirestore,
  useCollection,
  useAuth,
  useMemoFirebase,
  useUser,
} from "@/firebase";
import {
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
} from "@/firebase/non-blocking-updates";
import { collection, doc, query, serverTimestamp } from "firebase/firestore";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { Spinner } from "@/components/ui/spinner";
import { JobCard } from "@/components/job-card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  const jobsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, "orders")) : null),
    [firestore]
  );
  const { data: jobs, isLoading: isLoadingJobs } = useCollection<Job>(jobsQuery);

  const handleBookingSubmit = async (bookingData: {
    serviceId: string;
    bookingDate: Date;
    location: string;
    price: number;
  }) => {
    if (!firestore || !user) return;
    
    // Generate a simple 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    const newJob = {
      ...bookingData,
      userId: user.uid,
      status: "Pending",
      createdAt: serverTimestamp(),
      workerId: null,
      validationCode: otp,
    };
    
    addDocumentNonBlocking(collection(firestore, "orders"), newJob);

    toast({
      title: "Booking Successful!",
      description: "Your wash has been scheduled. Give the code to the worker when they finish.",
    });
  };

  const handleUpdateJob = (jobId: string, updates: Partial<Job>) => {
    if (!firestore) return;
    const jobRef = doc(firestore, "orders", jobId);
    updateDocumentNonBlocking(jobRef, updates);
  };

  const myOngoingJobs = jobs?.filter(j => 
    j.userId === user?.uid && ["Pending", "Accepted", "Arrived", "Started"].includes(j.status)
  ) || [];
  
  const myHistoryJobs = jobs?.filter(j => 
    j.userId === user?.uid && ["Completed", "Declined"].includes(j.status)
  ) || [];
  
  if (isUserLoading || isLoadingJobs) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Spinner size="large" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl p-4 md:p-8">
      <Tabs defaultValue="book" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
          <TabsTrigger value="book">Book a Wash</TabsTrigger>
          <TabsTrigger value="worker">Worker Portal</TabsTrigger>
        </TabsList>

        <TabsContent value="book" className="mt-0">
          <Tabs defaultValue="schedule" className="w-full">
            <TabsList className="flex justify-center mb-8 bg-muted/50 p-1 rounded-lg w-fit mx-auto">
              <TabsTrigger value="schedule">New Booking</TabsTrigger>
              <TabsTrigger value="ongoing">
                Ongoing <Badge variant="secondary" className="ml-2">{myOngoingJobs.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="schedule">
              <UserBooking onBookingSubmit={handleBookingSubmit} />
            </TabsContent>

            <TabsContent value="ongoing">
              {myOngoingJobs.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-lg">
                  No ongoing requests.
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {myOngoingJobs.map(job => (
                    <JobCard key={job.id} job={job} onUpdateJob={handleUpdateJob} currentUserId={user?.uid} viewMode="customer" />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="history">
              {myHistoryJobs.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-lg">
                  No order history.
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {myHistoryJobs.map(job => (
                    <JobCard key={job.id} job={job} onUpdateJob={handleUpdateJob} currentUserId={user?.uid} viewMode="customer" />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="worker" className="mt-0">
          <WorkerDashboard
            jobs={jobs || []}
            onUpdateJob={handleUpdateJob}
            currentUserId={user?.uid}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
