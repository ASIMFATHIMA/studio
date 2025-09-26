"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { DollarSign, Loader2, Wand2 } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { Pie, PieChart } from "recharts";
import { z } from "zod";

import { getRecommendationsAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { CalculationResult } from "@/lib/types";
import { Icons } from "@/components/icons";

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: "Please enter a valid amount." })
    .positive({ message: "Amount must be positive." }),
  interestRate: z.coerce
    .number({ invalid_type_error: "Please enter a valid rate." })
    .positive({ message: "Interest rate must be positive." })
    .max(100, { message: "Interest rate cannot exceed 100%." }),
  period: z.coerce
    .number({ invalid_type_error: "Please enter a valid period." })
    .int()
    .positive({ message: "Period must be positive." }),
  compoundingFrequency: z.coerce.number().positive(),
});

type FormValues = z.infer<typeof formSchema>;

const compoundingFrequencies = [
  { label: "Yearly", value: 1 },
  { label: "Half-Yearly", value: 2 },
  { label: "Quarterly", value: 4 },
  { label: "Monthly", value: 12 },
];

const chartConfig = {
  principal: { label: "Principal", color: "hsl(var(--chart-1))" },
  interest: { label: "Interest", color: "hsl(var(--chart-2))" },
} satisfies ChartConfig;

export function CalculatorView() {
  const [result, setResult] = React.useState<CalculationResult | null>(null);
  const [recommendation, setRecommendation] = React.useState<string | null>(
    null
  );
  const [isAiPending, startAiTransition] = React.useTransition();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 100000,
      interestRate: 6.5,
      period: 12,
      compoundingFrequency: 1,
    },
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const onSubmit = (values: FormValues) => {
    const { principal, interestRate, period, compoundingFrequency } = values;
    const rate = interestRate / 100;
    const years = period / 12;

    const maturityValue =
      principal *
      (1 + rate / compoundingFrequency) ** (compoundingFrequency * years);
    const totalInterest = maturityValue - principal;

    setResult({ principal, totalInterest, maturityValue });

    startAiTransition(async () => {
      setRecommendation(null);
      const aiResponse = await getRecommendationsAction({
        fdAmount: principal,
        interestRate: interestRate,
        period: period,
      });

      if (aiResponse.success) {
        setRecommendation(aiResponse.data.recommendations);
      } else {
        toast({
          variant: "destructive",
          title: "AI Error",
          description: aiResponse.error,
        });
      }
    });
  };

  const chartData = result
    ? [
        {
          name: "principal",
          value: result.principal,
          fill: "var(--color-principal)",
        },
        {
          name: "interest",
          value: result.totalInterest,
          fill: "var(--color-interest)",
        },
      ]
    : [];

  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Fixed Deposit Calculator</CardTitle>
              <CardDescription>
                Enter your investment details to calculate the maturity value.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="principal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Investment Amount (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" step="1000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="interestRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expected Interest Rate (%)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="period"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Investment Period (in months)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="compoundingFrequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Compounding Frequency</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(Number(value))}
                          defaultValue={String(field.value)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select compounding frequency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {compoundingFrequencies.map((freq) => (
                              <SelectItem key={freq.value} value={String(freq.value)}>
                                {freq.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Calculate
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>
        <div className="space-y-8 md:col-span-3">
          {!result ? (
            <Card className="flex h-full min-h-[500px] flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">See Your Returns</h3>
              <p className="text-muted-foreground">
                Your calculation results and AI-powered insights will appear here.
              </p>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Maturity Details</CardTitle>
                  <CardDescription>
                    Here is the breakdown of your investment returns.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-muted-foreground">Invested Amount</span>
                      <span className="font-medium">
                        {formatCurrency(result.principal)}
                      </span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-muted-foreground">Est. Returns</span>
                      <span className="font-medium">
                        {formatCurrency(result.totalInterest)}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-primary">
                      <span>Maturity Value</span>
                      <span>{formatCurrency(result.maturityValue)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center">
                    <ChartContainer
                      config={chartConfig}
                      className="mx-auto aspect-square h-[200px]"
                    >
                      <PieChart>
                        <ChartTooltip
                          cursor={false}
                          content={<ChartTooltipContent hideLabel />}
                        />
                        <Pie
                          data={chartData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={50}
                          strokeWidth={2}
                        />
                        <ChartLegend
                          content={<ChartLegendContent nameKey="name" />}
                          className="-mt-2"
                        />
                      </PieChart>
                    </ChartContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                    <Wand2 className="h-6 w-6 text-primary" />
                    <div>
                        <CardTitle>AI Financial Advisor</CardTitle>
                        <CardDescription>Personalized tips based on your input.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                  {isAiPending ? (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                  ) : recommendation ? (
                    <p className="text-sm text-foreground/80 whitespace-pre-wrap">{recommendation}</p>
                  ) : null }
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
