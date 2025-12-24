import { Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-dark-950 border-t border-dark-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-xl font-bold text-white mb-4">ExamPlatform</h3>
            <p className="text-dark-400 text-sm leading-relaxed max-w-md">
              Professional online examination platform designed for universities, placement
              preparation, and competitive assessments. Secure, AI-powered, and analytics-driven.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2">
              <FooterLink href="/exams">Exams</FooterLink>
              <FooterLink href="/dashboard">Dashboard</FooterLink>
              <FooterLink href="/leaderboard">Leaderboard</FooterLink>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Resources</h4>
            <ul className="space-y-2">
              <FooterLink href="/docs">Documentation</FooterLink>
              <FooterLink href="/support">Support</FooterLink>
              <FooterLink href="/privacy">Privacy Policy</FooterLink>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-dark-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-dark-500 text-sm">
            © 2025 ExamPlatform. All rights reserved.
          </p>
          
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <SocialLink href="#" icon={Github} />
            <SocialLink href="#" icon={Twitter} />
            <SocialLink href="#" icon={Linkedin} />
            <SocialLink href="#" icon={Mail} />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }) {
  return (
    <li>
      <a
        href={href}
        className="text-dark-400 hover:text-white text-sm transition-colors"
      >
        {children}
      </a>
    </li>
  );
}

function SocialLink({ href, icon: Icon }) {
  return (
    <a
      href={href}
      className="text-dark-500 hover:text-white transition-colors"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon className="w-5 h-5" />
    </a>
  );
}
