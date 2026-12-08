import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, Key, User, Landmark } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Switch } from '../components/ui/Switch';
import { BrandLoader } from '../components/common/BrandLoader';

export const Settings = () => {
  const { settings, updateRecruiterSettings, loading } = useApp();
  const [reduceTransparency, setReduceTransparency] = useState(
    () => typeof window !== 'undefined' && localStorage.getItem('thozhil-glass') === 'off'
  );

  const handleToggleGlass = (next) => {
    setReduceTransparency(next);
    const value = next ? 'off' : 'on';
    document.documentElement.dataset.glass = value;
    localStorage.setItem('thozhil-glass', value);
  };

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: {
      companyName: settings.companyName || '',
      recruiterName: settings.recruiterName || '',
      recruiterEmail: settings.recruiterEmail || '',
      apiKey: settings.apiKey || '',
      cameraSelected: settings.cameraSelected || 'default-cam',
      micSelected: settings.micSelected || 'default-mic'
    }
  });

  const onSubmit = async (data) => {
    await updateRecruiterSettings(data);
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center py-20">
        <BrandLoader message="Loading workspace preferences..." subMessage="Syncing enterprise integration settings" />
      </div>
    );
  }

  return (
    <div className="space-y-8 flex-grow flex flex-col max-w-3xl mx-auto w-full font-sans text-ink">
      {/* Header */}
      <div className="text-left select-none pb-2 border-b border-line">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Workspace Settings</h1>
        <p className="text-sm text-muted mt-0.5">Configure recruiter identity, default hardware devices, and API credentials.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left">
        {/* Recruiter Details */}
        <div className="glass-card rounded-card p-6 space-y-5">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Recruiter Profile</h3>
            <p className="text-xs text-muted mt-0.5">Primary workspace identity and organization details</p>
          </div>
          <div className="space-y-4">
            <Input
              label="Full Name"
              icon={User}
              {...register('recruiterName')}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Email Address"
                type="email"
                icon={User}
                {...register('recruiterEmail')}
              />
              <Input
                label="Company Name"
                icon={Landmark}
                {...register('companyName')}
              />
            </div>
          </div>
        </div>

        {/* Media devices configurations */}
        <div className="glass-card rounded-card p-6 space-y-5">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Media Device Defaults</h3>
            <p className="text-xs text-muted mt-0.5">Default video optical sensor and audio recording capture streams</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Default Video Capture Device"
              options={[
                { value: 'default-cam', label: 'FaceTime HD Camera (Built-in)' },
                { value: 'external-cam', label: 'Logitech StreamCam Pro' }
              ]}
              {...register('cameraSelected')}
            />
            <Select
              label="Default Audio Recording Stream"
              options={[
                { value: 'default-mic', label: 'Internal Microphone (Built-in)' },
                { value: 'external-mic', label: 'Yeti Nano USB Microphone' }
              ]}
              {...register('micSelected')}
            />
          </div>
        </div>

        {/* API configurations */}
        <div className="glass-card rounded-card p-6 space-y-5">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">API & Webhook Integrations</h3>
            <p className="text-xs text-muted mt-0.5">Connect your ATS integrations (Greenhouse, Lever, Ashby)</p>
          </div>
          <div className="space-y-4">
            <Input
              label="Platform Access Secret Key"
              type="text"
              icon={Key}
              readOnly
              {...register('apiKey')}
            />
            <p className="text-xs text-muted leading-relaxed">
              Use this secret access key to connect your ATS integrations (Greenhouse, Lever, Ashby). Keep this secret secure.
            </p>
          </div>
        </div>

        {/* Display & Transparency */}
        <div className="glass-card rounded-card p-6 space-y-4">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Display & Transparency</h3>
            <p className="text-xs text-muted mt-0.5">Adjust glass translucency across panels, cards, and overlays</p>
          </div>
          <Switch
            checked={reduceTransparency}
            onChange={handleToggleGlass}
            label="Reduce transparency"
            description="Replace translucent glass surfaces with solid opaque cards"
          />
        </div>

        {/* Save button controls */}
        <div className="flex justify-end select-none pt-2">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={isSubmitting}
            icon={Save}
          >
            Save Workspace Changes
          </Button>
        </div>
      </form>
    </div>
  );
};
