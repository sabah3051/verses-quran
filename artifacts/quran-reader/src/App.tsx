import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import Reader from '@/pages/reader';
import Surahs from '@/pages/surahs';
import SunnahPage from '@/pages/sunnah';
import SeerahPage from '@/pages/seerah';
import SearchPage from '@/pages/search';
import Verse from '@/pages/verse';
import Bookmarks from '@/pages/bookmarks';
import { Shell } from '@/components/shell';
import { RecitationProvider } from '@/lib/recitation';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } } });

function Router() {
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Reader} />
          <Route path="/page/:pageNumber" component={Reader} />
          <Route path="/surahs" component={Surahs} />
          <Route path="/sunnah" component={SunnahPage} />
          <Route path="/seerah" component={SeerahPage} />
          <Route path="/search" component={SearchPage} />
          <Route path="/verse/:verseKey" component={Verse} />
          <Route path="/bookmarks" component={Bookmarks} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RecitationProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </RecitationProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
