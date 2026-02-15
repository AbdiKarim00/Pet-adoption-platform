'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { OrganizationType } from '@/types';
import { GuardianShield, PawIcon, CloseIcon } from '@/components/ui/Icons';
import { GuardianSpinner } from '@/components/ui/GuardianSpinner';
import Image from 'next/image';
import Link from 'next/link';

export default function CreateOrganizationPage() {
  const router = useRouter();
  const { status } = useSession();
  const [formData, setFormData] = useState({
    organization_name: '',
    organization_type: '' as OrganizationType | '',
    registration_number: '',
    physical_address: '',
    phone: '',
    description: '',
  });
  const [documents, setDocuments] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [overallProgress, setOverallProgress] = useState(0);

  const organizationTypeOptions = [
    { value: 'shelter', label: 'Animal Shelter' },
    { value: 'ngo', label: 'NGO / Non-Profit Organization' },
    { value: 'independent_rescuer', label: 'Independent Rescuer' },
  ];

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setDocuments((prev) => [...prev, ...newFiles]);
      if (errors.documents) {
        setErrors((prev) => ({ ...prev, documents: '' }));
      }
    }
  };

  const removeDocument = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.organization_name.trim()) {
      newErrors.organization_name = 'Organization name is required';
    }

    if (!formData.organization_type) {
      newErrors.organization_type = 'Organization type is required';
    }

    if (!formData.physical_address.trim()) {
      newErrors.physical_address = 'Physical address is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\d\s\-\+\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number format';
    }

    if (documents.length === 0) {
      newErrors.documents = 'At least one verification document is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('organization_name', formData.organization_name);
      formDataToSend.append('organization_type', formData.organization_type);
      formDataToSend.append('registration_number', formData.registration_number);
      formDataToSend.append('physical_address', formData.physical_address);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('description', formData.description);

      documents.forEach((file) => {
        formDataToSend.append('documents', file);
      });

      const response = await apiClient.post('/api/organizations', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent: { loaded: number; total?: number }) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setOverallProgress(progress);
          }
        },
      });

      if (response.data) {
        router.push('/organization/profile');
      }
    } catch (error: unknown) {
      logger.apiError(API_ENDPOINTS.ORGANIZATIONS.CREATE, error as Error, {
        organization_name: formData.organization_name,
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((error as any).response?.data?.error?.message) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setGeneralError((error as any).response.data.error.message);
      } else {
        setGeneralError('An error occurred while creating your organization profile. Please try again.');
      }
    } finally {
      setLoading(false);
      setOverallProgress(0);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <GuardianSpinner message="Authenticating Identity..." fullScreen />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-auto py-12 px-6 font-outfit">
      <div className="absolute inset-0 z-0">
        <Image
          src="/auth-bg.png"
          alt="Auth Background"
          fill
          className="object-cover scale-110 blur-[2px]"
          priority
        />
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-3xl">
        <div className="glass-card p-12 md:p-16 space-y-12 border-white bg-white/80 shadow-3xl">
          <div className="text-center space-y-4">
            <Link href="/" className="inline-block hover:scale-110 transition-transform duration-700 ease-[var(--ease-guardian)]">
              <div className="w-16 h-16 bg-indigo-50 flex items-center justify-center">
                <PawIcon size={32} className="text-indigo-600 animate-cute-bounce" />
              </div>
            </Link>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Operational Base</h1>
            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">Establish your Shelter Identity Protocol</p>
          </div>

          <div className="space-y-10">
            {generalError && (
              <div className="p-5 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-700 text-[10px] font-black uppercase tracking-widest text-center">
                ⚠️ {generalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-12">
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-2">
                  <div className="h-[1px] flex-1 bg-slate-100" />
                  <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Identity Details</h2>
                  <div className="h-[1px] flex-1 bg-slate-100" />
                </div>

                <Input
                  id="organization_name"
                  name="organization_name"
                  type="text"
                  label="Legal Entity Name"
                  value={formData.organization_name}
                  onChange={handleChange}
                  error={errors.organization_name}
                  required
                  placeholder="e.g., NATIONAL RESCUE COMMAND"
                />

                <Select
                  id="organization_type"
                  name="organization_type"
                  label="Operation Type"
                  value={formData.organization_type}
                  onChange={handleChange}
                  error={errors.organization_type}
                  options={organizationTypeOptions}
                  placeholder="Select Protocol Role"
                  required
                />

                <Input
                  id="registration_number"
                  name="registration_number"
                  type="text"
                  label="Registration Cipher (Optional)"
                  value={formData.registration_number}
                  onChange={handleChange}
                  placeholder="Official status number"
                />
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-2">
                  <div className="h-[1px] flex-1 bg-slate-100" />
                  <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Operational Coordinates</h2>
                  <div className="h-[1px] flex-1 bg-slate-100" />
                </div>

                <Input
                  id="physical_address"
                  name="physical_address"
                  type="text"
                  label="Physical HQ Location"
                  value={formData.physical_address}
                  onChange={handleChange}
                  error={errors.physical_address}
                  required
                  placeholder="Street, City, Sector"
                />

                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  label="Primary Contact Line"
                  value={formData.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  required
                  placeholder="+254 XXX XXX XXX"
                />

                <div className="space-y-2">
                  <label htmlFor="description" className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Briefing & Mission Statement
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border-slate-100 p-6 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300"
                    placeholder="Describe your operational mission..."
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-2">
                  <div className="h-[1px] flex-1 bg-slate-100" />
                  <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Clearance Documents</h2>
                  <div className="h-[1px] flex-1 bg-slate-100" />
                </div>

                <div className="bg-slate-50 p-8 border-2 border-dashed border-slate-200 hover:border-indigo-400 transition-colors cursor-pointer relative group">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  />
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 bg-white shadow-sm flex items-center justify-center mx-auto text-slate-400 group-hover:text-indigo-600 transition-colors">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Upload Credentials</p>
                    <p className="text-[8px] text-slate-400 uppercase tracking-[0.2em]">PDF, Image, Word (Max 10MB)</p>
                  </div>
                </div>

                {errors.documents && (
                  <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest text-center">{errors.documents}</p>
                )}

                {documents.length > 0 && (
                  <div className="space-y-3">
                    {documents.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="p-2 bg-indigo-50 text-indigo-600 flex-shrink-0">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <span className="text-[10px] font-bold text-slate-600 truncate uppercase tracking-widest">{file.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDocument(index)}
                          className="p-2 text-slate-300 hover:text-red-600 transition-colors"
                        >
                          <CloseIcon size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 bg-indigo-50 border border-indigo-100 rounded-3xl">
                <div className="flex gap-4">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl h-fit">
                    <GuardianShield size={20} />
                  </div>
                  <div className="text-[10px] font-bold text-indigo-800 uppercase tracking-widest leading-relaxed">
                    <p className="font-black mb-1">Verification Protocol</p>
                    <p>
                      Your profile will be reviewed by National Registry administrators.
                      Verified organizations gain the ability to list protégés and receive adoption applications.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-6 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  disabled={loading}
                  className="btn-premium-secondary flex-1 py-6 text-[10px] tracking-[0.2em]"
                >
                  ABORT
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-premium-primary flex-[2] py-6 text-[10px] tracking-[0.2em] shadow-xl shadow-indigo-500/20 relative overflow-hidden"
                >
                  {loading && (
                    <div
                      className="absolute inset-0 bg-indigo-600/20 transition-all duration-300"
                      style={{ width: `${overallProgress}%` }}
                    />
                  )}
                  <span className="relative z-10">
                    {loading ? (
                      <div className="flex items-center justify-center gap-3">
                        <GuardianSpinner size="sm" />
                        UPLINKING PROTOCOL {overallProgress}%
                      </div>
                    ) : (
                      'SUBMIT PROTOCOL FOR REVIEW'
                    )}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
