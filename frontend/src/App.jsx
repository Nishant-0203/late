import { Outlet } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import Navbar from '@components/common/Navbar';
import Footer from '@components/common/Footer';
import Notification from '@components/common/Notification';

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!CLERK_PUBLISHABLE_KEY) {
  throw new Error('Missing Clerk Publishable Key');
}

export default function App() {
  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
      <div className="min-h-screen bg-dark-950 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <Notification />
      </div>
    </ClerkProvider>
  );
}
