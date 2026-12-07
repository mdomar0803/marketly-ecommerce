"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CheckCircle2, ChevronDown, Loader2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-error";
import { submitContactMessage } from "@/lib/content-api";
import { cn } from "@/lib/utils";

const subjects = [
  "Order support",
  "Product question",
  "Returns & refunds",
  "Partnership",
  "Something else",
];

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  subject: z.string().min(1, "Please choose a subject"),
  message: z
    .string()
    .min(10, "Tell us a little more (at least 10 characters)"),
});

type ContactFormData = z.infer<typeof contactSchema>;

const fieldClasses =
  "h-11 border-border/80 transition-all focus-visible:border-primary focus-visible:ring-primary/40";

export function ContactForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setServerError(null);

    try {
      await submitContactMessage({
        name: data.name.trim(),
        email: data.email.trim(),
        subject: data.subject,
        message: data.message.trim(),
      });
      reset();
      setSentTo(data.name);
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          "We could not send your message. Please try again.",
        ),
      );
    }
  };

  if (sentTo) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-primary/25 bg-primary/10 px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CheckCircle2 className="size-6" />
        </span>
        <div className="space-y-1">
          <h3 className="font-heading text-lg font-bold text-foreground">
            Thanks, {sentTo}!
          </h3>
          <p className="text-sm text-muted-foreground">
            Your message is on its way. We usually reply within one business
            day.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setSentTo(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-md bg-destructive/15 p-3 text-xs font-medium text-destructive"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label
            htmlFor="name"
            className="text-xs font-semibold uppercase text-muted-foreground"
          >
            Full name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="John Doe"
            autoComplete="name"
            aria-invalid={!!errors.name}
            {...register("name")}
            className={fieldClasses}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="email"
            className="text-xs font-semibold uppercase text-muted-foreground"
          >
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register("email")}
            className={fieldClasses}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="subject"
          className="text-xs font-semibold uppercase text-muted-foreground"
        >
          Subject
        </Label>
        <div className="relative">
          <select
            id="subject"
            aria-invalid={!!errors.subject}
            {...register("subject")}
            className={cn(
              "h-11 w-full appearance-none rounded-lg border border-border/80 bg-background px-3 pr-10 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-3 focus:ring-primary/40",
              errors.subject && "border-destructive",
            )}
          >
            <option value="" disabled>
              Select a topic
            </option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {errors.subject && (
          <p className="text-xs text-destructive">{errors.subject.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="message"
          className="text-xs font-semibold uppercase text-muted-foreground"
        >
          Message
        </Label>
        <textarea
          id="message"
          rows={6}
          placeholder="How can we help?"
          aria-invalid={!!errors.message}
          {...register("message")}
          className={cn(
            "w-full resize-y rounded-lg border border-border/80 bg-transparent px-3 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/40",
            errors.message && "border-destructive",
          )}
        />
        {errors.message && (
          <p className="text-xs text-destructive">{errors.message.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full gap-2 text-base font-semibold shadow-lg shadow-primary/25 transition-all hover:shadow-primary/40"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="size-4" />
            Send message
          </>
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        We usually reply within one business day.
      </p>
    </form>
  );
}
