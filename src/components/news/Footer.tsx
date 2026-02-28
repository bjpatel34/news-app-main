export function Footer() {
  return (
    <footer className="border-t border-border py-8">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center">
          <p className="text-xs text-muted-foreground max-w-2xl mx-auto">
            <strong>Disclaimer:</strong> We link to original publishers; content belongs to respective owners. 
            TrendingIndia is a news aggregator and does not claim ownership of any content.
          </p>
          <p className="text-xs text-muted-foreground mt-4">
            © {new Date().getFullYear()} TrendingIndia
          </p>
        </div>
      </div>
    </footer>
  );
}
