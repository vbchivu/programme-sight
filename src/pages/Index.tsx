import { ReviewQueue } from "@/components/ReviewQueue";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold text-foreground">Programme Validation</h1>
          <p className="text-sm text-muted-foreground">Review and validate scraped programme records</p>
        </div>
      </header>
      
      <main className="container mx-auto px-6 py-8">
        <ReviewQueue />
      </main>
    </div>
  );
};

export default Index;
