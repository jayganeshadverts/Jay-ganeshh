import { Button } from "@/components/ui/button";
import { ArrowRight, Mail } from "lucide-react";

export const CallToAction = () => {
  return (
    <section className="py-20 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h2 className="text-4xl font-bold mb-6">
            Let Us Make Your Brand Stand Out
          </h2>
          <p className="text-xl mb-8 text-primary-foreground/90">
            From flex printing to social media designs, we can tackle any advertising challenge! Contact us for the best quote.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="hero" 
              size="lg"
              className="bg-background text-primary hover:bg-background/90"
            >
              Get a Quote
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
            >
              <Mail className="h-5 w-5" />
              Email Us
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
