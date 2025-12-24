import { ArrowRight, Shield, Sparkles, BarChart3, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { motion } from 'framer-motion';

export default function Home() {
  const navigate = useNavigate();
  const { isSignedIn } = useUser();

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Practice. Perform.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">
                Prove.
              </span>
            </h1>
            <p className="text-xl text-dark-300 mb-12 max-w-2xl mx-auto leading-relaxed">
              Professional online examination platform designed for universities, placement
              preparation, and competitive assessments. Secure, AI-powered, and analytics-driven.
            </p>
            <div className="flex items-center justify-center space-x-4">
              {isSignedIn ? (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all flex items-center space-x-2 group"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              ) : (
                <>
                  <button
                    onClick={() => navigate('/register')}
                    className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all flex items-center space-x-2 group"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => navigate('/login')}
                    className="px-8 py-4 bg-dark-800 hover:bg-dark-700 text-white font-semibold rounded-xl border border-dark-700 transition-all"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* Decorative Background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-full -z-10 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-600 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Built for Excellence
            </h2>
            <p className="text-dark-400 text-lg">
              Everything you need for professional online examinations
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={Shield}
              title="Secure Exams"
              description="Advanced proctoring with fullscreen mode, tab detection, and violation tracking"
              color="primary"
            />
            <FeatureCard
              icon={Sparkles}
              title="AI-Generated Tests"
              description="Create exams instantly using AI with customizable difficulty and topics"
              color="purple"
            />
            <FeatureCard
              icon={BarChart3}
              title="Advanced Analytics"
              description="Detailed performance tracking, score trends, and comparative analysis"
              color="blue"
            />
            <FeatureCard
              icon={Award}
              title="Gamification"
              description="Earn badges, climb leaderboards, and track your progress"
              color="green"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Join thousands of students and institutions using ExamPlatform
          </p>
          {!isSignedIn && (
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-white text-primary-600 font-semibold rounded-xl hover:bg-primary-50 transition-all"
            >
              Create Free Account
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, color }) {
  const colorClasses = {
    primary: 'bg-primary-500/10 text-primary-400 border-primary-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-dark-900 border border-dark-800 rounded-xl p-6 hover:border-dark-700 transition-all group"
    >
      <div className={`w-12 h-12 rounded-lg border flex items-center justify-center mb-4 ${colorClasses[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-dark-400 text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}
