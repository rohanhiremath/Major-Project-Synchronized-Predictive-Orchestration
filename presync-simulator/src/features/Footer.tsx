/**
 * Footer with disclaimer and paper link
 */

import React from 'react'

export function Footer(): React.ReactElement {
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-50 py-16">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* About */}
          <div>
            <h4 className="font-semibold mb-4">About</h4>
            <p className="text-gray-400 text-sm">
              PreSync Simulator demonstrates how predictive auto-scaling can reduce latency and
              improve user experience by pre-emptively scaling before traffic spikes.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#how-it-works" className="text-gray-400 hover:text-gray-200">
                  How it works
                </a>
              </li>
              <li>
                <a href="#glossary" className="text-gray-400 hover:text-gray-200">
                  Glossary
                </a>
              </li>
              <li>
                <a
                  href="https://arxiv.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-gray-200"
                >
                  Read the paper →
                </a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold mb-4">Research</h4>
            <p className="text-gray-400 text-sm">
              This simulator is based on academic research into predictive auto-scaling policies.
              See the paper for methodology and production results.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          {/* Disclaimer */}
          <div className="bg-gray-800 rounded-lg p-6 mb-8">
            <p className="text-sm text-gray-300">
              <strong className="text-gray-50">Simulated model for illustration.</strong> This
              simulator uses deterministic synthetic traffic and simplified pod provisioning models.
              It is not measured production data. Results are illustrative and may not reflect
              real-world behavior. See the paper for production validation.
            </p>
          </div>

          {/* Copyright */}
          <div className="text-sm text-gray-500 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <p>&copy; {new Date().getFullYear()} PreSync Research. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-gray-300">
                Privacy
              </a>
              <a href="#" className="hover:text-gray-300">
                Terms
              </a>
              <a
                href="https://arxiv.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-300"
              >
                Paper
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
