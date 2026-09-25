import React, { useState, useContext } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { FaFacebook, FaInstagram, FaTwitter, FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa'
import { AuthContext } from '../context/AuthContext.jsx'
import { ThemeContext } from '../context/ThemeContext.jsx'
import RatingModal from './RatingModal.jsx'

export default function Footer() {
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  return (
    <>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white relative overflow-hidden">
        {location.pathname === '/' && (
          <>
            {/* CTA Section */}
            <div className="py-16 px-6 md:px-20">
              <div className="text-center">
                <h2 className="text-4xl font-bold mb-6 text-white">
                  Ready to Style Your Life?
                </h2>
                <p className="text-xl mb-8 text-gray-300">
                  Join thousands of fashion enthusiasts discovering their perfect look.
                </p>
                {user ? (
                  <button
                    onClick={() => navigate('/explore')}
                    className="px-12 py-6 bg-gradient-to-r from-green-500 to-teal-500 text-white text-2xl font-bold rounded-2xl hover:from-green-600 hover:to-teal-600 transition-all duration-300 shadow-2xl hover:shadow-xl hover:scale-105 transform cursor-pointer"
                  >
                    Start Shopping Now →
                  </button>
                ) : (
                  <button
                    onClick={() => navigate('/sign-up')}
                    className="px-12 py-6 bg-gradient-to-r from-orange-500 to-red-500 text-white text-2xl font-bold rounded-2xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-2xl hover:shadow-xl hover:scale-105 transform cursor-pointer"
                  >
                    Create Your Account
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        <footer className="py-8">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10" style={{ zIndex: -1 }}>
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-purple-500/20 to-pink-500/20"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Brand Section */}
            <div className="md:col-span-1">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                ReStyle
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                Discover unique fashion and style your life with our curated collection of second-hand treasures.
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-1">
              <h4 className="text-lg font-semibold mb-4 text-white">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link to="/" className="text-gray-300 hover:text-purple-400 transition-colors duration-200">Home</Link></li>
                <li><Link to="/explore" className="text-gray-300 hover:text-purple-400 transition-colors duration-200">Explore</Link></li>

                <li><Link to="/contact" className="text-gray-300 hover:text-purple-400 transition-colors duration-200">Contact</Link></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="md:col-span-1">
              <h4 className="text-lg font-semibold mb-4 text-white">Contact Us</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <FaPhone className="text-purple-400 w-4 h-4" />
                  <span className="text-gray-300 text-sm">+995 599 123 456</span>
                </div>
                <div className="flex items-center space-x-3">
                  <FaEnvelope className="text-purple-400 w-4 h-4" />
                  <span className="text-gray-300 text-sm">ReStyle@gmail.com</span>
                </div>
                <div className="flex items-center space-x-3">
                  <FaMapMarkerAlt className="text-purple-400 w-4 h-4" />
                  <span className="text-gray-300 text-sm">Tbilisi, Georgia</span>
                </div>
              </div>
            </div>

            {/* Social & Actions */}
            <div className="md:col-span-1">
              <h4 className="text-lg font-semibold mb-4 text-white">Follow Us</h4>
              <div className="flex space-x-4 mb-6">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-700 hover:bg-blue-600 p-3 rounded-full transition-all duration-300 transform hover:scale-110 hover:shadow-lg"
                  aria-label="Facebook"
                >
                  <FaFacebook className="w-5 h-5 text-white" />
                </a>
                <a
                  href="https://www.instagram.com/resty_leofficial?igsh=eGEzdW83bnNhYW5s&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-700 hover:bg-pink-600 p-3 rounded-full transition-all duration-300 transform hover:scale-110 hover:shadow-lg"
                  aria-label="Instagram"
                >
                  <FaInstagram className="w-5 h-5 text-white" />
                </a>
                <a
                  href="https://x.com/re_styleofff?s=11"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-700 hover:bg-sky-600 p-3 rounded-full transition-all duration-300 transform hover:scale-110 hover:shadow-lg"
                  aria-label="Twitter"
                >
                  <FaTwitter className="w-5 h-5 text-white" />
                </a>
              </div>
              <button
                onClick={() => setIsRatingModalOpen(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl w-full"
              >
                ⭐ Rate Our Website
              </button>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="border-t border-gray-700 mt-6 pt-6 flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} ReStyle. All rights reserved.
            </div>
            <div className="text-gray-400 text-sm mt-2 md:mt-0">

            </div>
          </div>
        </div>
      </footer>
      </div>
      <RatingModal isOpen={isRatingModalOpen} onClose={() => setIsRatingModalOpen(false)} />
    </>
  )
}

