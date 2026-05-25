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
import { collection, doc, query, serverTimestamp, where } from "firebase/firestore";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { Spinner } from "@/components/ui/spinner";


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
    try {
      const newJob = {
        ...bookingData,
        userId: user.uid,
        status: "Pending",
        createdAt: serverTimestamp(),
        workerId: null,
      };
      await addDocumentNonBlocking(collection(firestore, "orders"), newJob);

      toast({
        title: "Booking Successful!",
        description:
          "Your wash has been scheduled. A worker will accept it shortly.",
      });
    } catch (error) {
      console.error("Error booking wash:", error);
      toast({
        variant: "destructive",
        title: "Booking Failed",
        description: "Could not schedule your wash. Please try again.",
      });
    }
  };

  const handleUpdateJob = (jobId: string, updates: Partial<Job>) => {
    if (!firestore) return;
    const jobRef = doc(firestore, "orders", jobId);
    updateDocumentNonBlocking(jobRef, updates);
  };
  
  if (isUserLoading || isLoadingJobs) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Spinner size="large" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl p-4 md:p-8">
      <Tabs defaultValue="booking" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-lg mx-auto">
          <TabsTrigger value="booking">Book a Wash</TabsTrigger>
          <TabsTrigger value="worker">Worker Portal</TabsTrigger>
        </TabsList>
        <TabsContent value="booking" className="mt-6">
          <UserBooking onBookingSubmit={handleBookingSubmit} />
        </TabsContent>
        <TabsContent value="worker" className="mt-6">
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
