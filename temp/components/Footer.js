import React from 'react';
import { Github, Heart, ExternalLink } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="app-footer fade-in">
      <div className="text-center">
        <h3 className="text-primary font-semibold mb-4">MetroMind</h3>
        <p className="text-secondary text-sm mb-4">
          Comprehensive Delhi Metro analysis using public data sources. 
          Real-time tracking, crowd analysis, and historical trends to help commuters make informed travel decisions.
        </p>
        <div className="flex items-center justify-center space-x-4 mb-6">
          <a
            href="https://github.com/avashx/metromind"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 text-tertiary hover:text-accent transition-colors"
          >
            <Github className="h-4 w-4" />
            <span className="text-sm">GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <div className="flex items-center space-x-1 text-tertiary">
            <span className="text-sm">Made with</span>
            <Heart className="h-4 w-4 text-red-500" />
            <span className="text-sm">in Delhi</span>
          </div>
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-600 text-center">
          <div className="glass-container" style={{ padding: '1rem', marginBottom: '1rem', background: 'rgba(255, 204, 0, 0.1)' }}>
            <h4 className="text-accent font-medium mb-2">Important Disclaimers</h4>
            <ul className="text-tertiary text-xs space-y-1">
              <li>• Real-time data is estimated based on schedules and may not reflect actual conditions</li>
              <li>• Crowd density includes mock data where real-time information is unavailable</li>
              <li>• This is an independent project and not affiliated with Delhi Metro Rail Corporation</li>
            </ul>
          </div>
          
          <p className="text-tertiary text-xs">&copy; 2024 MetroMind. Open source project.</p>
          <p className="text-tertiary text-xs mt-1">
            Data updated every 30 seconds • Last update: {new Date().toLocaleTimeString()}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;