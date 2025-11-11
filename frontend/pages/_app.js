// pages/_app.js
import Layout from '../components/Layout';
import { AuthProvider } from '../context/AuthContext';
import '../styles/globals.css'; // Assuming you have a basic CSS file (e.g., for Tailwind setup)
import { AnimatePresence } from 'framer-motion';

function MyApp({ Component, pageProps, router }) {
  
  // Exclude Layout/Auth Protection for the login page
  const isLoginPage = router.pathname === '/'; 

  return (
    <AuthProvider>
      <Layout>
        {/* AnimatePresence enables exit animations */}
        <AnimatePresence mode="wait" initial={false}>
            <Component {...pageProps} key={router.route} />
        </AnimatePresence>
      </Layout>
    </AuthProvider>
  );
}

export default MyApp;