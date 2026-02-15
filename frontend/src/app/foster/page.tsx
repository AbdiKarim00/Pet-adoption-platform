'use client';

import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/Button';
import { GuardianShield, PawIcon, LocationPin, HeartIcon } from '@/components/ui/Icons';
import { MainLayout } from '@/components/layout/MainLayout';

export default function FosterPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const handleGetStarted = () => {
    if (status === 'authenticated') {
      router.push('/foster/dashboard');
    } else {
      router.push('/auth/login?callbackUrl=/foster/dashboard');
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
        {/* Hero Section with Brand Identity */}
        <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-20 overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M30 30c0-11.046 8.954-20 20-20s20 8.954 20 20 20 8.954-20-20-20zm0-2c12.15 0 22 9.85 22 22s-9.85 22-22 22-22-9.85-22-22z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>
          
          <div className="relative max-w-7xl mx-auto px-4">
            <div className="text-center">
              {/* Brand Logo and Title */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <GuardianShield size={48} className="text-white" />
                </div>
                <div className="text-left">
                  <h1 className="text-5xl font-black tracking-tight mb-2">
                    PawsConnect <span className="text-yellow-300">Foster Network</span>
                  </h1>
                  <p className="text-xl text-indigo-100 font-medium">
                    Kenya's Trusted Pet Foster Community
                  </p>
                </div>
              </div>
              
              <p className="text-2xl text-indigo-100 max-w-4xl mx-auto leading-relaxed mb-8">
                Join Kenya's premier foster network and provide loving temporary homes for pets awaiting adoption. 
                Make a life-saving impact in your community while being part of a trusted, verified network of caregivers across the country.
              </p>
              
              {/* Key Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                  <div className="text-4xl font-black mb-2">500+</div>
                  <div className="text-indigo-100 font-medium">Active Foster Families</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                  <div className="text-4xl font-black mb-2">1,200+</div>
                  <div className="text-indigo-100 font-medium">Pets Fostered</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                  <div className="text-4xl font-black mb-2">47 Counties</div>
                  <div className="text-indigo-100 font-medium">Nationwide Coverage</div>
                </div>
              </div>
            </div>
          </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-16">
          {/* Enhanced Action Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {/* For Foster Caregivers */}
            <div className="group relative bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 border border-indigo-100 overflow-hidden">
              {/* Gradient Border Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <HeartIcon size={32} className="text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 mb-1">
                      Become a Foster
                    </h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-sm font-medium text-green-600">Active Need</span>
                    </div>
                  </div>
                </div>
              
                <p className="text-lg text-gray-700 leading-relaxed mb-8">
                  Join Kenya's trusted network of foster caregivers. Provide temporary, loving homes for pets while they await permanent adoption. Full support, training, and supplies provided.
                </p>
              
                {/* Enhanced Benefits */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <PawIcon size={16} className="text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Complete Support System</div>
                      <div className="text-sm text-gray-600">Medical care, food, and supplies provided by partner shelters</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <LocationPin size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Nationwide Network</div>
                      <div className="text-sm text-gray-600">Connect with shelters across all 47 Kenyan counties</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <GuardianShield size={16} className="text-purple-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Verified Community</div>
                      <div className="text-sm text-gray-600">Background-checked and trusted foster families</div>
                    </div>
                  </div>
                </div>
              
                <Button
                  variant="primary"
                  fullWidth
                  size="lg"
                  onClick={handleGetStarted}
                  className="group-hover:scale-105 transition-transform duration-300"
                >
                  <span className="flex items-center justify-center gap-2">
                    {status === 'authenticated' ? 'Go to Dashboard' : 'Start Fostering'}
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5-5m5 5v-10m-5 10v10" />
                    </svg>
                  </span>
                </Button>
              </div>
            </div>

            {/* For Shelters */}
            <div className="group relative bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 border border-purple-100 overflow-hidden">
              {/* Gradient Border Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <GuardianShield size={32} className="text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 mb-1">
                      Find Fosters
                    </h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                      <span className="text-sm font-medium text-blue-600">500+ Available</span>
                    </div>
                  </div>
                </div>
              
                <p className="text-lg text-gray-700 leading-relaxed mb-8">
                  Access our verified network of foster families across Kenya. Find perfect temporary homes for your pets with advanced matching and real-time availability tracking.
                </p>
              
                {/* Enhanced Features */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <LocationPin size={16} className="text-indigo-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Smart Matching</div>
                      <div className="text-sm text-gray-600">AI-powered compatibility matching for optimal placements</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <HeartIcon size={16} className="text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Real-time Tracking</div>
                      <div className="text-sm text-gray-600">Monitor foster progress and communication</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <PawIcon size={16} className="text-orange-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Vetted Caregivers</div>
                      <div className="text-sm text-gray-600">All foster families background-checked and trained</div>
                    </div>
                  </div>
                </div>
              
                <Button
                  variant="primary"
                  fullWidth
                  size="lg"
                  onClick={handleGetStarted}
                  className="group-hover:scale-105 transition-transform duration-300"
                >
                  <span className="flex items-center justify-center gap-2">
                    {status === 'authenticated' ? 'Manage Fosters' : 'Search Fosters'}
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </span>
                </Button>
              </div>
            </div>
          </div>

          {/* Enhanced How It Works */}
          <div className="bg-white rounded-2xl shadow-xl border border-indigo-100 mb-16 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
              <div className="flex items-center gap-3">
                <GuardianShield size={24} className="text-white" />
                <h2 className="text-2xl font-black">How PawsConnect Foster Care Works</h2>
              </div>
            </div>
          
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Step 1 */}
                <div className="text-center group">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <span className="text-3xl font-black text-indigo-600">1</span>
                    </div>
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0.5 h-12 bg-gradient-to-b from-indigo-300 to-transparent opacity-30" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Register & Verify
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Complete your foster profile with housing details, preferences, and experience. 
                    Our team verifies all foster families to ensure safe, loving environments for pets in need.
                  </p>
                </div>
                
                {/* Step 2 */}
                <div className="text-center group">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <span className="text-3xl font-black text-purple-600">2</span>
                    </div>
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0.5 h-12 bg-gradient-to-b from-purple-300 to-transparent opacity-30" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Smart Matching
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Shelters search our network using AI-powered matching to find perfect foster families 
                    based on pet needs, location, and foster preferences. Real-time availability updates.
                  </p>
                </div>
                
                {/* Step 3 */}
                <div className="text-center group">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <span className="text-3xl font-black text-green-600">3</span>
                    </div>
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0.5 h-12 bg-gradient-to-b from-green-300 to-transparent opacity-30" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Foster & Support
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Provide temporary care with full support from our team. Medical care, supplies, training, 
                    and 24/7 assistance throughout the foster period until permanent adoption.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced FAQ */}
          <div className="bg-white rounded-2xl shadow-xl border border-indigo-100 mb-16 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
              <div className="flex items-center gap-3">
                <HeartIcon size={24} className="text-white" />
                <h2 className="text-2xl font-black">Frequently Asked Questions</h2>
              </div>
            </div>
          
            <div className="p-8 space-y-8">
              <div className="group">
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors duration-300">
                  How long does fostering typically last in Kenya?
                </h3>
                <p className="text-gray-700 leading-relaxed group-hover:text-gray-900 transition-colors duration-300">
                  Foster periods vary depending on pet's needs and adoption timeline. Short-term placements (2-4 weeks) are common for medical recovery, 
                  while long-term placements (2-6 months) may be needed for puppies/kittens or special needs animals. 
                  We work with your schedule to find perfect duration match.
                </p>
              </div>
              
              <div className="group">
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors duration-300">
                  What expenses are covered by PawsConnect partner shelters?
                </h3>
                <p className="text-gray-700 leading-relaxed group-hover:text-gray-900 transition-colors duration-300">
                  Our partner shelters provide comprehensive support including all medical expenses, quality pet food, 
                  necessary supplies, and emergency veterinary care. Foster families receive a starter kit and 
                  have access to our 24/7 support hotline for any immediate needs.
                </p>
              </div>
              
              <div className="group">
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors duration-300">
                  Can I foster if I have other pets or children?
                </h3>
                <p className="text-gray-700 leading-relaxed group-hover:text-gray-900 transition-colors duration-300">
                  Absolutely! Many of our successful foster families have children and/or other pets. We carefully match 
                  pets based on temperament, energy levels, and household composition to ensure harmonious placements. 
                  Your current pets are vaccinated and health-checked at our expense.
                </p>
              </div>
              
              <div className="group">
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors duration-300">
                  What areas in Kenya need foster families most?
                </h3>
                <p className="text-gray-700 leading-relaxed group-hover:text-gray-900 transition-colors duration-300">
                  We currently have high demand for foster families in Nairobi, Mombasa, Kisumu, and Nakuru. 
                  Rural areas often need emergency foster support for rescued animals. 
                  <span className="font-semibold text-indigo-600">Sign up today and help us save more lives in your community!</span>
                </p>
              </div>
              
              <div className="group">
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors duration-300">
                  How do I become a verified foster with PawsConnect?
                </h3>
                <p className="text-gray-700 leading-relaxed group-hover:text-gray-900 transition-colors duration-300">
                  Start by completing our registration form and background check process. We'll schedule a home visit, 
                  provide basic foster training, and connect you with local shelters. Once verified, 
                  you'll receive priority placement opportunities and full support from our team.
                </p>
              </div>
            </div>
          </div>

          {/* Trust & Safety Section */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-8 mb-16 border border-green-100">
            <div className="text-center">
              <div className="flex items-center justify-center gap-4 mb-6">
                <GuardianShield size={32} className="text-green-600" />
                <h2 className="text-3xl font-black text-gray-900">
                  Trusted & Verified
                </h2>
              </div>
              <p className="text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed mb-8">
                All foster families undergo comprehensive background checks, home visits, and training. 
                Your safety and animals' welfare are our top priorities. Join Kenya's most trusted 
                pet foster network today.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Background Checked</h3>
                  <p className="text-sm text-gray-600">All families verified</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">24/7 Support</h3>
                  <p className="text-sm text-gray-600">Always available to help</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Trained</h3>
                  <p className="text-sm text-gray-600">Expert pet care guidance</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
