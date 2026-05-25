"use client";

import type { Job } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JobCard } from "./job-card";
import { Badge } from "./ui/badge";

interface WorkerDashboardProps {
  jobs: Job[];
  onUpdateJob: (jobId: string, updates: Partial<Job>) => void;
  currentUserId?: string | null;
}

export function WorkerDashboard({ jobs, onUpdateJob, currentUserId }: WorkerDashboardProps) {
  const newJobs = jobs.filter((job) => job.status === "Pending");
  const ongoingJobs = jobs.filter((job) =>
    ["Accepted", "Arrived", "Started"].includes(job.status) && job.workerId === currentUserId
  );
  const completedJobs = jobs.filter((job) => ["Completed", "Declined"].includes(job.status) && job.workerId === currentUserId);

  const renderJobList = (jobList: Job[], emptyMessage: string) => {
    if (jobList.length === 0) {
      return (
        <div className="text-center text-muted-foreground py-20 border-2 border-dashed rounded-xl">
          <p>{emptyMessage}</p>
        </div>
      );
    }
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {jobList.map((job) => (
          <JobCard 
            key={job.id} 
            job={job} 
            onUpdateJob={onUpdateJob} 
            currentUserId={currentUserId} 
            viewMode="worker"
          />
        ))}
      </div>
    );
  };
  
  const CounterBadge = ({count}: {count: number}) => {
    if (count === 0) return null;
    return <Badge variant="secondary" className="ml-2">{count}</Badge>
  }

  return (
    <Tabs defaultValue="new" className="w-full">
      <TabsList className="flex justify-center mb-8 bg-muted/50 p-1 rounded-lg w-fit mx-auto">
        <TabsTrigger value="new">New Jobs <CounterBadge count={newJobs.length} /></TabsTrigger>
        <TabsTrigger value="ongoing">My Jobs <CounterBadge count={ongoingJobs.length} /></TabsTrigger>
        <TabsTrigger value="completed">History</TabsTrigger>
      </TabsList>
      <TabsContent value="new" className="mt-0">
        {renderJobList(newJobs, "No new job requests at the moment.")}
      </TabsContent>
      <TabsContent value="ongoing" className="mt-0">
        {renderJobList(ongoingJobs, "You have no ongoing jobs.")}
      </TabsContent>
      <TabsContent value="completed" className="mt-0">
        {renderJobList(completedJobs, "You have no completed jobs yet.")}
      </TabsContent>
    </Tabs>
  );
}
