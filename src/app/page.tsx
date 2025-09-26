import BmiCalculatorCard from "@/components/bmi-calculator-card";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-primary font-headline">BMI Insights</h1>
          <p className="text-muted-foreground mt-2 text-lg">A smart BMI calculator with visual feedback and AI-powered advice.</p>
        </header>
        <BmiCalculatorCard />
      </div>
    </main>
  );
}
