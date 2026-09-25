import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext.jsx';
import { 
  User, Mail, Lock, Check, X, ChevronRight, ChevronLeft, 
  Camera, Heart, Hash, Music, Film, Gamepad2, Code, Palette, 
  BookOpen, Plane, Utensils, Dumbbell, Sparkles, Chrome
} from 'lucide-react';
import axiosInstance from "../axios.js";

// Interest tags
const interestTags = [
  { id: 'technology', label: 'Technology', icon: Code },
  { id: 'art', label: 'Art', icon: Palette },
  { id: 'science', label: 'Science', icon: BookOpen },
  { id: 'sports', label: 'Sports', icon: Dumbbell },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'film', label: 'Film', icon: Film },
  { id: 'food', label: 'Food', icon: Utensils },
  { id: 'travel', label: 'Travel', icon: Plane },
  { id: 'gaming', label: 'Gaming', icon: Gamepad2 },
  { id: 'photography', label: 'Photography', icon: Camera },
  { id: 'fitness', label: 'Fitness', icon: Heart },
  { id: 'reading', label: 'Reading', icon: BookOpen },
];

// Pronoun options
const pronouns = [
  { value: 'he/him', label: 'he/him' },
  { value: 'she/her', label: 'she/her' },
  { value: 'they/them', label: 'they/them' },
  { value: 'custom', label: 'custom' },
];

const steps = [
  { id: 1, label: 'Account' },
  { id: 2, label: 'Profile' },
  { id: 3, label: 'Interests' },
  { id: 4, label: 'Finish' },
];

export default function SignUp() {
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);
  
  // Form data
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [selectedPronouns, setSelectedPronouns] = useState('');
  const [customPronouns, setCustomPronouns] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  
  // Validation states
  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordsMatch, setPasswordsMatch] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { logIn } = useContext(AuthContext);

  // Check username availability (debounced)
  useEffect(() => {
    if (!username || username.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    setCheckingUsername(true);
    const timer = setTimeout(async () => {
      try {
        const res = await axiosInstance.get(`/api/auth/check-username/${username}`);
        setUsernameAvailable(res.data.available);
      } catch {
        setUsernameAvailable(false);
      } finally {
        setCheckingUsername(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [username]);

  // Password strength meter
  useEffect(() => {
    let strength = 0;
    if (password.length >= 6) strength += 1;
    if (password.length >= 10) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    setPasswordStrength(Math.min(strength, 4));
  }, [password]);

  // Password match indicator
  useEffect(() => {
    if (!confirmPassword) {
      setPasswordsMatch(null);
    } else {
      setPasswordsMatch(password === confirmPassword);
    }
  }, [password, confirmPassword]);

  const handleNext = () => {
    setDirection(1);
    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const handleBack = () => {
    setDirection(-1);
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const toggleInterest = (interestId) => {
    setSelectedInterests(prev => 
      prev.includes(interestId)
        ? prev.filter(id => id !== interestId)
        : [...prev, interestId]
    );
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      let payload;
      
      if (avatar) {
        // Use FormData if there's an avatar file
        const formData = new FormData();
        formData.append('username', username);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('displayName', displayName);
        formData.append('bio', bio);
        formData.append('pronouns', selectedPronouns === 'custom' ? customPronouns : selectedPronouns);
        formData.append('interests', JSON.stringify(selectedInterests));
        formData.append('avatar', avatar);
        payload = formData;
      } else {
        // Use JSON if no avatar
        payload = {
          username,
          email,
          password,
          displayName,
          bio,
          pronouns: selectedPronouns === 'custom' ? customPronouns : selectedPronouns,
          interests: selectedInterests
        };
      }

      console.log('Sending registration with:', avatar ? 'FormData' : payload);
      
      const resp = await axiosInstance.post("/api/auth/register", payload, {
        withCredentials: true
      });

      const data = resp.data;

      if (resp.status === 201) {
        if (data.user) logIn(data.user);
        toast.success('Welcome to SCROLLA!');
        navigate('/');
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (e) {
      console.error('Registration error:', e.response?.data || e.message);
      setError(e.response?.data?.message || e.response?.data?.error || e.message || "Something went wrong");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction < 0 ? 300 : -300,
      opacity: 0,
    }),
  };

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)' };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <aside className="relative hidden min-h-screen w-[46%] flex-col justify-between overflow-hidden px-12 py-10 lg:flex xl:px-16" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
        <Link to="/" className="relative z-10 w-fit font-display text-3xl font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>SCROLLA</Link>
        <div className="relative z-10 max-w-xl pb-12">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent-primary)' }}>A place to share and connect</p>
          <h2 className="font-display text-6xl leading-[1.08] xl:text-7xl">Make room for a new point of view.</h2>
          <p className="mt-7 max-w-sm text-lg leading-8" style={{ color: 'var(--text-secondary)' }}>Share what you’re into, follow your curiosity, and meet people who get it.</p>
        </div>
        <div className="relative z-10 flex items-center gap-4 border-t border-[var(--border)] pt-5 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
          <span>Start with what you love.</span>
        </div>
        <div aria-hidden="true" className="absolute bottom-0 right-0 top-0 w-px bg-[var(--border)]" />
      </aside>

      {/* Right Panel - Form */}
      <div className="flex min-h-screen w-full flex-col justify-center px-5 py-8 sm:px-10 lg:w-[54%]" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <Link to="/" className="mx-auto mb-7 block w-full max-w-[34rem] font-display text-2xl font-bold tracking-wide text-[var(--text-primary)] lg:hidden">SCROLLA</Link>
        {/* Step Indicator */}
        <div className="mx-auto mb-5 w-full max-w-[34rem]">
          <div className="mb-3 flex items-center justify-between gap-2">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => {
                    if (step.id < currentStep) {
                      setDirection(step.id < currentStep ? -1 : 1);
                      setCurrentStep(step.id);
                    }
                  }}
                  disabled={step.id > currentStep}
                  aria-current={step.id === currentStep ? 'step' : undefined}
                  className={`flex min-w-0 items-center gap-2 text-xs font-medium transition-colors sm:text-sm ${
                    step.id <= currentStep ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs ${
                    step.id <= currentStep ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]' : 'border-[var(--border)]'
                  }`}>{step.id}</span>
                  <span className="hidden sm:inline">{step.label}</span>
                </button>
                {index < steps.length - 1 && (
                  <div className={`h-px min-w-2 flex-1 ${step.id < currentStep ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border)]'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
          <p className="text-right text-xs" style={{ color: bgColors.muted }}>
            {currentStep} of {steps.length} · {steps[currentStep - 1].label}
          </p>
        </div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto w-full max-w-[34rem] py-2 sm:py-4"
        >
          <AnimatePresence mode="wait" custom={direction}>
            {currentStep === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-primary)]">First things first</p>
                <h2 className="mb-6 font-display text-4xl font-bold" style={{ color: bgColors.text }}>Create your account</h2>
                
                {/* Username with live availability */}
                <div className="relative">
                  <label className="block text-sm mb-2" style={{ color: bgColors.muted }}>Username</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg" style={{ color: bgColors.muted }}>@</span>
                    <input
                      type="text"
                      value={username}
                      onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      required
                      placeholder="your_handle"
                      className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-3 pl-8 pr-12 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                      style={{ color: bgColors.text }}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      {checkingUsername ? (
                        <div className="w-5 h-5 border-2 border-gray-300 border-t-[var(--accent-primary)] rounded-full animate-spin" />
                      ) : usernameAvailable === true ? (
                        <Check className="w-5 h-5 text-green-500" />
                      ) : usernameAvailable === false ? (
                        <X className="w-5 h-5 text-red-500" />
                      ) : null}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: bgColors.muted }}>Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: bgColors.muted }} />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-3 pl-12 pr-4 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                      style={{ color: bgColors.text }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: bgColors.muted }}>Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: bgColors.muted }} />
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="At least 6 characters"
                      className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-3 pl-12 pr-4 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                      style={{ color: bgColors.text }}
                    />
                  </div>
                  {/* Password Strength Meter */}
                  <div className="flex gap-1 mt-2">
                    {[1, 2, 3, 4].map(level => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          passwordStrength >= level
                            ? level <= 1 ? 'bg-red-500' : level <= 2 ? 'bg-orange-500' : level <= 3 ? 'bg-yellow-500' : 'bg-green-500'
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: bgColors.muted }}>Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: bgColors.muted }} />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      required
                      placeholder="Repeat your password"
                      className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-3 pl-12 pr-4 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                      style={{ color: bgColors.text }}
                    />
                    {passwordsMatch !== null && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        {passwordsMatch ? (
                          <Check className="w-5 h-5 text-green-500" />
                        ) : (
                          <X className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-primary)]">Make it yours</p>
                <h2 className="mb-6 font-display text-4xl font-bold" style={{ color: bgColors.text }}>Your profile</h2>
                
                {/* Avatar Upload */}
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="w-24 h-24 overflow-hidden rounded-full border-4 border-[var(--bg-card)] shadow-lg">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[var(--bg-secondary)]">
                          <User className="w-10 h-10" style={{ color: bgColors.muted }} />
                        </div>
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 w-8 h-8 bg-[var(--accent-primary)] rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-lg">
                      <Camera className="w-4 h-4 text-[var(--accent-foreground)]" />
                      <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: bgColors.muted }}>Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    required
                    placeholder="How should we introduce you?"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                    style={{ color: bgColors.text }}
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: bgColors.muted }}>
                    Bio <span style={{ color: bgColors.muted }}>(optional)</span>
                  </label>
                  <textarea
                    value={bio}
                    onChange={e => setBio(e.target.value.slice(0, 160))}
                    rows={3}
                    className="w-full resize-none rounded-md border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                    style={{ color: bgColors.text }}
                    placeholder="Tell us about yourself..."
                  />
                  <p className={`text-xs mt-1 ${bio.length >= 140 ? (bio.length >= 155 ? 'text-red-500' : 'text-orange-500') : ''}`}>
                    {bio.length}/160
                  </p>
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: bgColors.muted }}>Pronouns <span>(optional)</span></label>
                  <div className="flex flex-wrap gap-2">
                    {pronouns.map(pronoun => (
                      <button
                        key={pronoun.value}
                        onClick={() => setSelectedPronouns(pronoun.value)}
                        className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                          selectedPronouns === pronoun.value
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                            : 'bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[var(--accent-primary)]'
                        }`}
                      >
                        {pronoun.label}
                      </button>
                    ))}
                  </div>
                  {selectedPronouns === 'custom' && (
                    <motion.input
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      type="text"
                      value={customPronouns}
                      onChange={e => setCustomPronouns(e.target.value)}
                      placeholder="Enter your pronouns"
                      className="mt-2 w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] px-4 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                      style={{ color: bgColors.text }}
                    />
                  )}
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-primary)]">Shape your feed</p>
                <h2 className="mb-2 font-display text-4xl font-bold" style={{ color: bgColors.text }}>What interests you?</h2>
                <p className="text-sm mb-4" style={{ color: bgColors.muted }}>Select at least 3 topics to personalize your feed</p>
                
                <div className="grid grid-cols-3 gap-2">
                  {interestTags.map(interest => {
                    const Icon = interest.icon;
                    const isSelected = selectedInterests.includes(interest.id);
                    return (
                      <motion.button
                        key={interest.id}
                        onClick={() => toggleInterest(interest.id)}
                        whileTap={{ scale: 0.95 }}
                        className={`p-3 rounded-xl text-sm font-medium transition-all flex flex-col items-center gap-2 ${
                          isSelected
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                            : 'bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[var(--accent-primary)]'
                        }`}
                        style={{ color: isSelected ? 'var(--accent-foreground)' : bgColors.text }}
                      >
                        <Icon className="w-5 h-5" />
                        {interest.label}
                      </motion.button>
                    );
                  })}
                </div>

                <p className="text-center mt-4" style={{ color: bgColors.muted }}>
                  {selectedInterests.length}/3 selected {selectedInterests.length >= 3 && '✓'}
                </p>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <p className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-primary)]">Ready when you are</p>
                <h2 className="font-display text-4xl font-bold text-center" style={{ color: bgColors.text }}>A good place to start.</h2>
                
                {/* Success Animation */}
                <div className="flex justify-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent-primary)]"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <Sparkles className="h-9 w-9 text-[var(--accent-foreground)]" />
                    </motion.div>
                  </motion.div>
                </div>

                {/* Summary Card */}
                <div className="border-y border-[var(--border)] py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[var(--bg-secondary)]">
                          <User className="w-8 h-8 text-[var(--accent-primary)]" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-lg" style={{ color: bgColors.text }}>{displayName || username}</p>
                      <p style={{ color: bgColors.muted }}>@{username}</p>
                      <div className="flex gap-1 mt-1">
                        {selectedInterests.slice(0, 3).map(id => (
                          <span key={id} className="text-xs px-2 py-0.5 bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-sm">
                            {interestTags.find(t => t.id === id)?.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm">
                    {error}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between border-t border-[var(--border)] pt-5">
            {currentStep > 1 ? (
              <motion.button
                onClick={handleBack}
                whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-2 font-medium hover:border-[var(--accent-primary)]"
                style={{ color: bgColors.text }}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </motion.button>
            ) : (
              <div />
            )}

            {currentStep < 4 ? (
              <motion.button
                onClick={handleNext}
                whileTap={{ scale: 0.97 }}
                disabled={
                  (currentStep === 1 && (!username || !email || !password || !confirmPassword || !passwordsMatch || !usernameAvailable)) ||
                  (currentStep === 2 && !displayName) ||
                  (currentStep === 3 && selectedInterests.length < 3)
                }
                className="flex items-center gap-2 rounded-md bg-[var(--accent-primary)] px-6 py-2.5 font-medium text-[var(--accent-foreground)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </motion.button>
            ) : (
              <motion.button
                onClick={handleSubmit}
                whileTap={{ scale: 0.97 }}
                disabled={loading}
                className="flex items-center gap-2 rounded-md bg-[var(--accent-primary)] px-6 py-2.5 font-medium text-[var(--accent-foreground)] transition-colors hover:opacity-90 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[var(--accent-foreground)]/30 border-t-[var(--accent-foreground)] rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>Launch SCROLLA <Sparkles className="w-4 h-4" /></>
                )}
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Sign In Link */}
        <p className="mt-6 text-center" style={{ color: bgColors.muted }}>
          Already have an account?{' '}
          <Link to="/log-in" className="font-semibold text-[var(--accent-primary)]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
