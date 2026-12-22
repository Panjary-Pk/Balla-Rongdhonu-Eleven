// ============================================================================
// BALLA RONGDHONU ELEVEN - PLACEHOLDER PAGE
// ============================================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, AlertTriangle, Clock, Hammer, Wrench } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { SpectatorNavigation } from '../components/Navigation';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  backPath?: string;
  features?: string[];
}

export function PlaceholderPage({
  title,
  description,
  icon: Icon,
  backPath = '/',
  features = [],
}: PlaceholderPageProps) {
  return (
    <div className="min-h-screen bg-bg-primary pb-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Back Button */}
        {backPath && (
          <Link to={backPath} className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary mb-8 touch-manipulation">
            <ChevronLeft className="w-5 h-5" />
            Back
          </Link>
        )}

        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-2xl bg-brand-sky/10 flex items-center justify-center mx-auto mb-6">
            <Icon className="w-8 h-8 text-brand-sky" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-3">{title}</h1>
          <p className="text-text-secondary max-w-xl mx-auto">{description}</p>
        </div>

        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-amber/10 border border-brand-amber/30 text-brand-amber text-sm font-medium mb-8 mx-auto">
          <AlertTriangle className="w-4 h-4" />
          <span>Under Development</span>
        </div>

        {/* Features List */}
        {features.length > 0 && (
          <Card variant="outlined">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4">Planned Features</h2>
              <ul className="space-y-3">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3 text-text-secondary">
                    <Clock className="w-5 h-5 text-brand-sky flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Coming Soon */}
        <Card variant="outlined" className="mt-8">
          <CardContent className="p-6 text-center">
            <Wrench className="w-12 h-12 mx-auto text-text-muted/50 mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">Coming Soon</h3>
            <p className="text-text-secondary mb-4">
              This page is being built as part of the phased development plan.
              Check the development status for progress updates.
            </p>
            <Link to="/admin">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <SpectatorNavigation />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Admin Placeholder
// ---------------------------------------------------------------------------

interface AdminPlaceholderProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  features?: string[];
}

export function AdminPlaceholderPage({
  title,
  description,
  icon: Icon,
  features = [],
}: AdminPlaceholderProps) {
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-sky/10 text-brand-sky text-sm font-medium mb-3">
            <Icon className="w-4 h-4" />
            <span>Admin</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">{title}</h1>
          <p className="text-text-secondary mt-1">{description}</p>
        </div>
      </div>

      {/* Status */}
      <Card variant="outlined" className="border-brand-amber/30 bg-brand-amber/5">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-brand-amber flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-text-primary">Under Development</h3>
              <p className="text-text-secondary mt-1">
                This admin section is being implemented in the current development phase.
                Check the DEVELOPMENT_STATUS.md for progress.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      {features.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Planned Features</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3 p-4 rounded-xl bg-bg-tertiary/50">
                  <Hammer className="w-5 h-5 text-brand-sky flex-shrink-0" />
                  <span className="text-text-secondary">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}