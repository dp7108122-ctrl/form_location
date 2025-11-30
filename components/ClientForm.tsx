import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Save, AlertCircle, Calendar } from 'lucide-react';
import { validateEmail, validatePhone, validateRequired } from '../utils/validation';
import { ClientData } from '../types';

interface ClientFormProps {
  onSubmit: (data: ClientData) => void;
  initialData?: ClientData | null;
  onCancelEdit?: () => void;
}

const AVAILABLE_SKILLS = ['React', 'Angular', 'Vue', 'Node.js', 'Python', 'Java', 'UI/UX', 'DevOps', 'Go', 'Flutter'];

export const ClientForm: React.FC<ClientFormProps> = ({ onSubmit, initialData, onCancelEdit }) => {
  const [formData, setFormData] = useState<Omit<ClientData, 'id'>>({
    fullName: '',
    email: '',
    contact: '',
    gender: '',
    skills: [],
    address: '',
    meetingDate: '',
    lat: '',
    lng: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({ ...initialData });
    } else {
      setFormData({
        fullName: '',
        email: '',
        contact: '',
        gender: '',
        skills: [],
        address: '',
        meetingDate: '',
        lat: '',
        lng: ''
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 10) {
      setFormData(prev => ({ ...prev, contact: val }));
      if (errors.contact) setErrors(prev => ({ ...prev, contact: '' }));
    }
  };

  const handleSkillToggle = (skill: string) => {
    setFormData(prev => {
      const skills = prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill];
      return { ...prev, skills };
    });
    if (errors.skills) setErrors(prev => ({ ...prev, skills: '' }));
  };

  const getLocation = () => {
    setIsLocating(true);
    
    if (!('geolocation' in navigator)) {
      alert("Geolocation is not supported by your browser");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6)
        }));
        setIsLocating(false);
      },
      (error) => {
        console.error("Error getting location", error);
        let errorMessage = "Unable to retrieve location.";
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permission denied. Please enable it in your browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "The request to get user location timed out.";
            break;
        }
        alert(errorMessage);
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const openGoogleMap = () => {
    if (formData.lat && formData.lng) {
      window.open(`https://www.google.com/maps?q=${formData.lat},${formData.lng}`, '_blank', 'noopener,noreferrer');
    } else {
      alert("No location coordinates available. Click 'Get Current Location' first.");
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validateRequired(formData.fullName)) newErrors.fullName = 'Full Name is required';
    if (!validateEmail(formData.email)) newErrors.email = 'Valid Gmail address is required (@gmail.com)';
    if (!validatePhone(formData.contact)) newErrors.contact = 'Contact must be exactly 10 digits';
    if (!formData.gender) newErrors.gender = 'Please select a gender';
    if (formData.skills.length === 0) newErrors.skills = 'Select at least one skill';
    if (!validateRequired(formData.address)) newErrors.address = 'Address is required';
    if (!formData.meetingDate) newErrors.meetingDate = 'Date of meeting is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Safe ID generation for environments where crypto.randomUUID might be missing (e.g. non-secure contexts)
  const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        id: initialData?.id || generateId(),
        ...formData
      });
      
      if (!initialData) {
        setFormData({
            fullName: '',
            email: '',
            contact: '',
            gender: '',
            skills: [],
            address: '',
            meetingDate: '',
            lat: '',
            lng: ''
        });
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {initialData ? 'Edit Client' : 'New Client Registration'}
        </h2>
        {initialData && (
             <button onClick={onCancelEdit} className="text-sm text-red-500 hover:text-red-700 underline">Cancel Edit</button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Full Name */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border bg-slate-50 dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all ${errors.fullName ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'}`}
            placeholder="John Doe"
          />
          {errors.fullName && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12}/> {errors.fullName}</p>}
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border bg-slate-50 dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all ${errors.email ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'}`}
            placeholder="example@gmail.com"
          />
          {errors.email && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12}/> {errors.email}</p>}
        </div>

        {/* Contact */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Contact Number</label>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">
              +91
            </span>
            <input
              type="text"
              name="contact"
              value={formData.contact}
              onChange={handleContactChange}
              className={`flex-1 px-4 py-2 rounded-r-lg border bg-slate-50 dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all ${errors.contact ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'}`}
              placeholder="9876543210"
            />
          </div>
          {errors.contact && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12}/> {errors.contact}</p>}
        </div>

        {/* Gender */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Gender</label>
          <div className="flex gap-4">
            {['Male', 'Female', 'Other'].map((g) => (
              <label key={g} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  checked={formData.gender === g}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary dark:bg-gray-700 dark:border-gray-600"
                />
                <span className="text-slate-700 dark:text-slate-300">{g}</span>
              </label>
            ))}
          </div>
          {errors.gender && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12}/> {errors.gender}</p>}
        </div>

        {/* Skills */}
        <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Skills</label>
            <div className="flex flex-wrap gap-2 p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900">
                {AVAILABLE_SKILLS.map(skill => (
                    <button
                        type="button"
                        key={skill}
                        onClick={() => handleSkillToggle(skill)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                            formData.skills.includes(skill)
                                ? 'bg-primary text-white shadow-md'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                        }`}
                    >
                        {skill}
                    </button>
                ))}
            </div>
            {errors.skills && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12}/> {errors.skills}</p>}
        </div>

        {/* Meeting Date */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Date of Meeting</label>
          <div className="relative">
            <input
                type="datetime-local"
                name="meetingDate"
                value={formData.meetingDate}
                onChange={handleChange}
                className={`w-full px-4 py-2 rounded-lg border bg-slate-50 dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all ${errors.meetingDate ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'}`}
            />
            <Calendar className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={18}/>
          </div>
          {errors.meetingDate && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12}/> {errors.meetingDate}</p>}
        </div>

        {/* Address */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Address</label>
          <textarea
            name="address"
            rows={3}
            value={formData.address}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border bg-slate-50 dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all resize-none ${errors.address ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'}`}
            placeholder="Street address, City, State..."
          ></textarea>
           {errors.address && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12}/> {errors.address}</p>}
        </div>

        {/* Location Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <button
                type="button"
                onClick={getLocation}
                disabled={isLocating}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors disabled:opacity-50"
            >
                <Navigation size={18} className={isLocating ? 'animate-spin' : ''} />
                {isLocating ? 'Locating...' : (formData.lat ? 'Update Location' : 'Get Current Location')}
            </button>
            <button
                type="button"
                onClick={openGoogleMap}
                disabled={!formData.lat || !formData.lng}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  formData.lat && formData.lng 
                    ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800' 
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                }`}
            >
                <MapPin size={18} />
                Open Google Map
            </button>
        </div>
        
        {/* Hidden inputs / Visual confirmation for lat/lng */}
        <div className={`text-xs text-center transition-all duration-300 overflow-hidden ${formData.lat ? 'h-5 mt-1 opacity-100' : 'h-0 opacity-0'}`}>
            <span className="text-green-600 dark:text-green-400 font-medium">Location Captured:</span> 
            <span className="text-slate-500 dark:text-slate-400 ml-1">{formData.lat}, {formData.lng}</span>
        </div>

        <button
          type="submit"
          className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
        >
          <Save size={20} />
          {initialData ? 'Update Client' : 'Submit Record'}
        </button>
      </form>
    </motion.div>
  );
};