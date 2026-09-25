import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../axios';
import { ThemeContext } from '../context/ThemeContext.jsx';
import { toast } from 'react-toastify';
import { Upload, User, Globe, Mail, FileText, CheckCircle } from 'lucide-react';

const AddCVForm = () => {
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    height: '',
    weight: '',
    nationality: '',
    languages: [],
    instagram: '',
    email: '',
    profileImage: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLanguagesChange = (e) => {
    const languages = e.target.value.split(',').map(lang => lang.trim()).filter(lang => lang);
    setFormData(prev => ({
      ...prev,
      languages
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataImg = new FormData();
    formDataImg.append('image', file);

    setImageUploading(true);
    try {
      const response = await axios.post('/api/cv/upload', formDataImg, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({
        ...prev,
        profileImage: response.data.imageUrl
      }));
    } catch (error) {
      console.error('Image upload failed:', error);
    } finally {
      setImageUploading(false);
    }
  };

  // ---------- STEP VALIDATION AND NAVIGATION ------------------
  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.profileImage;
      case 2:
        return formData.height && formData.weight && formData.nationality;
      case 3:
        return formData.languages.length > 0 && formData.email;
      case 4:
        return true; // optional fields
      case 5:
        return true;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    } else {
      toast.error('Please fill in all required fields before proceeding.');
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // ---------- RENDER STEP CONTENT ------------------
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      case 5:
        return renderStep5();
      default:
        return null;
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <label className={`block text-lg font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-4`}>
          <Upload className="inline h-5 w-5 mr-2" />
          Your Profile Image
        </label>
        <div className="relative">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            disabled={imageUploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className={`w-32 h-32 rounded-full border-4 border-dashed ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'} flex items-center justify-center hover:border-blue-500 transition-colors`}>
            {formData.profileImage ? (
              <img src={formData.profileImage} alt="Profile" className="w-full h-full rounded-full object-cover" />
            ) : (
              <span className={`text-4xl ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>+</span>
            )}
          </div>
        </div>
        {imageUploading && <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mt-2`}>Uploading...</p>}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <>
      <div>
        <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          <User className="inline h-4 w-4 mr-2" />
          Height (cm)
        </label>
        <input
          type="number"
          name="height"
          value={formData.height}
          onChange={handleInputChange}
          required
          className={`w-full px-4 py-3 border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
          placeholder="e.g., 175"
        />
      </div>

      <div>
        <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          <User className="inline h-4 w-4 mr-2" />
          Weight (kg)
        </label>
        <input
          type="number"
          name="weight"
          value={formData.weight}
          onChange={handleInputChange}
          required
          className={`w-full px-4 py-3 border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
          placeholder="e.g., 70"
        />
      </div>

      <div>
        <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          <Globe className="inline h-4 w-4 mr-2" />
          Nationality
        </label>
        <input
          type="text"
          name="nationality"
          value={formData.nationality}
          onChange={handleInputChange}
          required
          className={`w-full px-4 py-3 border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
          placeholder="e.g., American"
        />
      </div>
    </>
  );

  const renderStep3 = () => (
    <>
      <div>
        <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          <Globe className="inline h-4 w-4 mr-2" />
          Languages (comma-separated)
        </label>
        <input
          type="text"
          placeholder="English, Spanish, French"
          value={formData.languages.join(', ')}
          onChange={handleLanguagesChange}
          required
          className={`w-full px-4 py-3 border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
        />
      </div>

      <div>
        <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          <Mail className="inline h-4 w-4 mr-2" />
          Email
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          required
          className={`w-full px-4 py-3 border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
          placeholder="your.email@example.com"
        />
      </div>
    </>
  );

  const renderStep4 = () => (
    <>
      <div>
        <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          Instagram (optional)
        </label>
        <input
          type="text"
          name="instagram"
          value={formData.instagram}
          onChange={handleInputChange}
          placeholder="@username"
          className={`w-full px-4 py-3 border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
        />
      </div>

      <div>
        <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          <FileText className="inline h-4 w-4 mr-2" />
          Shortly describe yourself
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="Tell us a bit about yourself..."
          rows="5"
          className={`w-full px-4 py-3 border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none`}
        />
      </div>
    </>
  );

  const renderStep5 = () => (
    <div className="space-y-6">
      <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
        <CheckCircle className="inline h-5 w-5 mr-2" />
        Review Your CV
      </h3>

      {formData.profileImage && (
        <div className="flex justify-center">
          <img src={formData.profileImage} alt="Profile" className="w-24 h-24 rounded-full object-cover" />
        </div>
      )}

      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
        <h4 className={`font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Your Details</h4>
        <p><strong>Height:</strong> {formData.height} cm</p>
        <p><strong>Weight:</strong> {formData.weight} kg</p>
        <p><strong>Nationality:</strong> {formData.nationality}</p>
        <p><strong>Languages:</strong> {formData.languages.join(', ')}</p>
        <p><strong>Email:</strong> {formData.email}</p>
        {formData.instagram && <p><strong>Instagram:</strong> {formData.instagram}</p>}
        {formData.description && <p><strong>Description:</strong> {formData.description}</p>}
      </div>
    </div>
  );

  const handleSubmitCV = async () => {
    // Validate form
    if (!formData.height || !formData.weight || !formData.nationality || !formData.languages.length || !formData.email) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(
        '/api/cv/checkout',
        formData,
        { withCredentials: true }
      );
      toast.success(response.data.message);
      navigate('/cv-marketplace');
    } catch (error) {
      toast.error('CV submission failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 animate-gradient bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className={`max-w-4xl mx-auto rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${
        theme === "dark" ? "bg-gray-800/70 border border-gray-700" : "bg-white/70 border border-gray-200"
      }`}>
        <div className={`px-8 py-6 ${theme === "dark" ? "bg-gradient-to-r from-blue-600 to-purple-600" : "bg-gradient-to-r from-blue-500 to-purple-500"}`}>
          <h2 className="text-3xl font-bold text-white text-center">Add Your CV</h2>
          <p className="text-blue-100 text-center mt-2">Fill in your details to create your CV</p>
        </div>

        {/* PROGRESS INDICATOR */}
        <div className="px-8 pt-6">
          <div className="flex justify-between items-center mb-4">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
              <div
                key={step}
                className={`flex-1 h-2 rounded mx-1 ${
                  step <= currentStep
                    ? theme === "dark"
                      ? "bg-blue-400"
                      : "bg-blue-500"
                    : theme === "dark"
                    ? "bg-gray-600"
                    : "bg-gray-300"
                }`}
              />
            ))}
          </div>
          <p className={`text-center text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
            Step {currentStep} of {totalSteps}
          </p>
        </div>

        <form className="p-8 space-y-6">
          {renderStepContent()}

          {/* NAVIGATION BUTTONS */}
          <div className="flex justify-between pt-6">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  theme === "dark"
                    ? "bg-gray-600 hover:bg-gray-500 text-gray-200"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                }`}
              >
                Previous
              </button>
            )}
            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 focus:ring-4 focus:ring-blue-300 ml-auto"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitCV}
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 focus:ring-4 focus:ring-blue-300 ml-auto disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <CheckCircle className="inline h-5 w-5 mr-2" />
                {loading ? 'Submitting...' : 'Submit CV'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCVForm;