"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format, startOfDay } from "date-fns";
import { Calendar as CalendarIcon, Clock, IndianRupee } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { services, locations } from "@/lib/data";
import { useState } from "react";
import { Service } from "@/lib/types";

const BookingFormSchema = z.object({
  serviceId: z.string({ required_error: "Please select a service." }),
  bookingDate: z.date({ required_error: "Please select a date." }),
  bookingTime: z.string({ required_error: "Please select a time." }),
  location: z.string({ required_error: "Please select a location." }),
});

type BookingFormValues = z.infer<typeof BookingFormSchema>;

interface UserBookingProps {
  onBookingSubmit: (data: {
    serviceId: string;
    bookingDate: Date;
    location: string;
    price: number;
  }) => void;
}

export function UserBooking({ onBookingSubmit }: UserBookingProps) {
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(BookingFormSchema),
    defaultValues: {
      bookingDate: new Date(),
    }
  });

  function onSubmit(data: BookingFormValues) {
    if (!selectedService) return;

    const [hours, minutes] = data.bookingTime.split(":").map(Number);
    const bookingDateWithTime = new Date(data.bookingDate);
    bookingDateWithTime.setHours(hours, minutes, 0, 0);

    onBookingSubmit({
      serviceId: data.serviceId,
      bookingDate: bookingDateWithTime,
      location: data.location,
      price: selectedService.price,
    });
    form.reset();
    setSelectedService(null);
  }

  const timeSlots = Array.from({ length: 12 }, (_, i) => {
    const hour = i + 8; // 8 AM to 7 PM
    return [`${String(hour).padStart(2, '0')}:00`, `${String(hour).padStart(2, '0')}:30`];
  }).flat();
  timeSlots.pop(); // Remove 20:00

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Schedule Your Wash</CardTitle>
        <CardDescription>
          Choose your service, time, and location to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service</FormLabel>
                  <Select onValueChange={(value) => {
                    field.onChange(value);
                    setSelectedService(services.find(s => s.id === value) || null);
                  }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a washing service" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {services.map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedService && (
                    <div className="pt-2 flex items-start gap-4 text-sm text-muted-foreground">
                      <div className="flex-1">{selectedService.description}</div>
                      <div className="flex flex-col text-right">
                        <span className="font-semibold text-foreground flex items-center gap-1 justify-end"><IndianRupee size={14}/> {selectedService.price.toFixed(2)}</span>
                        <span className="flex items-center gap-1 justify-end"><Clock size={14}/> {selectedService.duration} min</span>
                      </div>
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="bookingDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => startOfDay(date) < startOfDay(new Date())}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bookingTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a time slot" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            {format(new Date(`1970-01-01T${time}:00`), 'p')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a parking location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Service is available only within Lakeshore Greens society.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              size="lg"
              disabled={!selectedService}
            >
              Book Now
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
